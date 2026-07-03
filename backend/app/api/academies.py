from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Academy, Review

router = APIRouter(prefix="/academies", tags=["academies"])

SORTABLE = {"capacity", "instructor_count"}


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
        "average_rating": rating["average_rating"] if rating else None,
        "review_count": rating["review_count"] if rating else 0,
    }


@router.get("")
def list_academies(
    region_id: int | None = None,
    sort_by: str | None = None,
    order: str = Query(default="asc", pattern="^(asc|desc)$"),
    field_name: str | None = None,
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
    if field_name is not None:
        stmt = stmt.where(Academy.field_name == field_name)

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


@router.get("/{academy_id}")
def get_academy(academy_id: int, session: Session = Depends(get_session)):
    academy = session.get(Academy, academy_id)
    if academy is None:
        raise HTTPException(status_code=404, detail="academy not found")
    stats = _rating_stats(session, [academy.id])
    return _serialize(academy, stats.get(academy.id))
