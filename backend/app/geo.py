"""좌표 관련 공용 헬퍼 — 네이버 지오코딩 호출과 거리 계산."""

import math

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.models import Region

NAVER_GEOCODE_URL = "https://maps.apigw.ntruss.com/map-geocode/v2/geocode"


def geocoding_configured() -> bool:
    return bool(settings.naver_maps_client_id and settings.naver_maps_client_secret)


def geocode_address(query: str, client: httpx.Client) -> tuple[float, float] | None:
    """주소/지역명을 (위도, 경도)로 변환한다. 결과가 없으면 None."""
    resp = client.get(
        NAVER_GEOCODE_URL,
        params={"query": query},
        headers={
            "X-NCP-APIGW-API-KEY-ID": settings.naver_maps_client_id,
            "X-NCP-APIGW-API-KEY": settings.naver_maps_client_secret,
        },
        timeout=10,
    )
    resp.raise_for_status()
    addresses = resp.json().get("addresses", [])
    if not addresses:
        return None
    return float(addresses[0]["y"]), float(addresses[0]["x"])


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def find_nearest_region(session: Session, lat: float, lng: float) -> Region | None:
    """좌표에서 가장 가까운 시/군/구. 좌표가 백필된 지역만 대상으로 한다."""
    candidates = session.scalars(
        select(Region)
        .where(Region.level == "sigungu", Region.latitude.is_not(None))
        .options(joinedload(Region.parent))
    ).all()
    if not candidates:
        return None
    return min(candidates, key=lambda r: haversine_km(lat, lng, r.latitude, r.longitude))


def region_full_name(region: Region) -> str:
    return f"{region.parent.name} {region.name}" if region.parent else region.name
