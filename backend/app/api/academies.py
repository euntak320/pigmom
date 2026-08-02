import re
import statistics

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.db import get_session
from app.geo import (
    find_nearest_region,
    geocode_address,
    geocoding_configured,
    haversine_km,
    region_full_name,
)
from app.models import Academy, Review

router = APIRouter(prefix="/academies", tags=["academies"])

SORTABLE = {"capacity", "instructor_count"}

# "내 위치에서 찾기"용 좌표 캐시 정책. 요청마다 조금씩 채워 첫 응답이 느려지지 않게 하고,
# 지역당 상한까지만 지오코딩해 API 호출을 아낀다.
NEARBY_GEOCODE_BATCH = 8
NEARBY_GEOCODE_CAP = 60

# 수강료 공시 원문("과정명:금액, 과정명:금액, ...")에서 금액만 추출한다.
_TUITION_AMOUNT_RE = re.compile(r":\s*(\d+)")

# 1만 원 미만은 미기재(0)·오기재로 보고 통계에서 제외한다.
_MIN_VALID_TUITION = 10_000


def _parse_tuition_amounts(raw: str) -> list[int]:
    return [
        amount
        for m in _TUITION_AMOUNT_RE.findall(raw)
        if (amount := int(m)) >= _MIN_VALID_TUITION
    ]


def _summarize(values: list[int]) -> dict:
    return {
        "count": len(values),
        "average": round(statistics.fmean(values)),
        "median": round(statistics.median(values)),
        "min": min(values),
        "max": max(values),
    }


def _rating_stats(session: Session, academy_ids: list[int]) -> dict[int, dict]:
    if not academy_ids:
        return {}
    stmt = (
        select(Review.academy_id, func.avg(Review.rating), func.count(Review.id))
        .where(Review.academy_id.in_(academy_ids))
        .group_by(Review.academy_id)
    )
    return {
        academy_id: {"average_rating": round(avg, 1), "review_count": count}
        for academy_id, avg, count in session.execute(stmt).all()
    }


def _serialize(a: Academy, rating: dict | None = None) -> dict:
    return {
        "id": a.id,
        "aca_asnum": a.aca_asnum,
        "name": a.name,
        "region_id": a.region_id,
        "registration_status": a.registration_status,
        "field_name": a.field_name,
        "series_name": a.series_name,
        "course_name": a.course_name,
        "capacity": a.capacity,
        "instructor_count": a.instructor_count,
        "tuition_fee_raw": a.tuition_fee_raw,
        "tuition_disclosed": a.tuition_disclosed,
        "is_dormitory": a.is_dormitory,
        "road_address": a.road_address,
        "latitude": a.latitude,
        "longitude": a.longitude,
        "average_rating": rating["average_rating"] if rating else None,
        "review_count": rating["review_count"] if rating else 0,
    }


@router.get("")
def list_academies(
    region_id: int | None = None,
    sort_by: str | None = None,
    order: str = Query(default="asc", pattern="^(asc|desc)$"),
    field_name: list[str] | None = Query(default=None),
    q: str | None = None,
    ids: list[int] | None = Query(default=None),
    limit: int = Query(default=24, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    session: Session = Depends(get_session),
):
    stmt = select(Academy)
    if ids is not None:
        stmt = stmt.where(Academy.id.in_(ids))
    if region_id is not None:
        stmt = stmt.where(Academy.region_id == region_id)
    if field_name:
        stmt = stmt.where(Academy.field_name.in_(field_name))
    if q:
        # 학원명뿐 아니라 "국어"·"영어"·"수학" 같은 과목 검색도 되도록 과정명·계열명·
        # 수강료 공시 원문(과정별 과목명이 담겨 있음)까지 함께 훑는다.
        like = f"%{q}%"
        stmt = stmt.where(
            or_(
                Academy.name.ilike(like),
                Academy.course_name.ilike(like),
                Academy.series_name.ilike(like),
                Academy.tuition_fee_raw.ilike(like),
            )
        )

    total = session.scalar(select(func.count()).select_from(stmt.subquery()))

    if sort_by in SORTABLE:
        column = getattr(Academy, sort_by)
        ordering = column.desc() if order == "desc" else column.asc()
        stmt = stmt.order_by(ordering.nulls_last(), Academy.id)
    else:
        stmt = stmt.order_by(Academy.id)

    academies = session.scalars(stmt.limit(limit).offset(offset)).all()
    stats = _rating_stats(session, [a.id for a in academies])
    return {"total": total, "items": [_serialize(a, stats.get(a.id)) for a in academies]}


@router.get("/fields")
def list_field_names(
    region_id: int | None = None,
    session: Session = Depends(get_session),
):
    stmt = select(Academy.field_name).distinct().where(Academy.field_name.is_not(None))
    if region_id is not None:
        stmt = stmt.where(Academy.region_id == region_id)
    return sorted(session.scalars(stmt).all())


@router.get("/tuition-stats")
def tuition_stats(
    region_id: int | None = None,
    session: Session = Depends(get_session),
):
    """지역별 수강료 시세. 학원마다 공시된 과정별 금액의 중앙값을 대표값으로 삼아
    분야별로 집계한다. 공시 원문 기반 참고용 통계."""
    count_stmt = select(func.count()).select_from(Academy)
    if region_id is not None:
        count_stmt = count_stmt.where(Academy.region_id == region_id)
    academy_count = session.scalar(count_stmt)

    stmt = select(Academy.field_name, Academy.tuition_fee_raw).where(
        Academy.tuition_fee_raw.is_not(None), Academy.tuition_fee_raw != ""
    )
    if region_id is not None:
        stmt = stmt.where(Academy.region_id == region_id)

    representatives: list[int] = []
    by_field: dict[str, list[int]] = {}
    for field_name, raw in session.execute(stmt).all():
        amounts = _parse_tuition_amounts(raw)
        if not amounts:
            continue
        representative = round(statistics.median(amounts))
        representatives.append(representative)
        by_field.setdefault(field_name or "기타", []).append(representative)

    fields = sorted(
        ({"field_name": name, **_summarize(values)} for name, values in by_field.items()),
        key=lambda f: f["count"],
        reverse=True,
    )
    return {
        "region_id": region_id,
        "academy_count": academy_count,
        "overall": _summarize(representatives) if representatives else None,
        "fields": fields,
    }


def _fill_missing_coordinates(session: Session, region_id: int) -> None:
    """해당 지역에서 좌표가 비어 있는 학원 일부를 지오코딩해 저장한다."""
    if not geocoding_configured():
        return

    geocoded_count = session.scalar(
        select(func.count())
        .select_from(Academy)
        .where(Academy.region_id == region_id, Academy.latitude.is_not(None))
    )
    quota = min(NEARBY_GEOCODE_BATCH, NEARBY_GEOCODE_CAP - geocoded_count)
    if quota <= 0:
        return

    pending = session.scalars(
        select(Academy)
        .where(
            Academy.region_id == region_id,
            Academy.latitude.is_(None),
            Academy.road_address.is_not(None),
        )
        .order_by(Academy.capacity.desc().nulls_last(), Academy.id)
        .limit(quota)
    ).all()
    if not pending:
        return

    with httpx.Client() as client:
        for academy in pending:
            try:
                point = geocode_address(academy.road_address, client)
            except httpx.HTTPError:
                break  # 외부 API 장애 — 남은 건 다음 요청에서 다시 시도한다
            if point is not None:
                academy.latitude, academy.longitude = point
    session.commit()


@router.get("/nearby")
def nearby_academies(
    lat: float,
    lng: float,
    limit: int = Query(default=6, ge=1, le=20),
    session: Session = Depends(get_session),
):
    """현재 위치에서 가장 가까운 시/군/구의 학원을 거리순으로 돌려준다."""
    region = find_nearest_region(session, lat, lng)
    if region is None:
        raise HTTPException(status_code=503, detail="region coordinates not loaded")

    _fill_missing_coordinates(session, region.id)

    candidates = session.scalars(
        select(Academy).where(Academy.region_id == region.id, Academy.latitude.is_not(None))
    ).all()
    ranked = sorted(candidates, key=lambda a: haversine_km(lat, lng, a.latitude, a.longitude))[
        :limit
    ]
    stats = _rating_stats(session, [a.id for a in ranked])

    total = session.scalar(
        select(func.count()).select_from(Academy).where(Academy.region_id == region.id)
    )
    return {
        "region": {
            "id": region.id,
            "name": region.name,
            "full_name": region_full_name(region),
            "academy_count": total,
        },
        "items": [
            {
                **_serialize(a, stats.get(a.id)),
                "distance_km": round(haversine_km(lat, lng, a.latitude, a.longitude), 2),
            }
            for a in ranked
        ],
    }


@router.get("/{academy_id}")
def get_academy(academy_id: int, session: Session = Depends(get_session)):
    academy = session.get(Academy, academy_id)
    if academy is None:
        raise HTTPException(status_code=404, detail="academy not found")
    stats = _rating_stats(session, [academy.id])
    return _serialize(academy, stats.get(academy.id))
