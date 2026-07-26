from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_session
from app.geo import find_nearest_region, haversine_km, region_full_name
from app.models import Region

router = APIRouter(prefix="/regions", tags=["regions"])


@router.get("")
def list_regions(parent_id: int | None = None, session: Session = Depends(get_session)):
    stmt = select(Region).where(Region.parent_id == parent_id)
    regions = session.scalars(stmt).all()
    return [
        {"id": r.id, "name": r.name, "level": r.level, "parent_id": r.parent_id} for r in regions
    ]


@router.get("/nearest")
def nearest_region(lat: float, lng: float, session: Session = Depends(get_session)):
    """좌표에서 가장 가까운 시/군/구를 반환한다."""
    region = find_nearest_region(session, lat, lng)
    if region is None:
        raise HTTPException(status_code=503, detail="region coordinates not loaded")

    return {
        "id": region.id,
        "name": region.name,
        "full_name": region_full_name(region),
        "level": region.level,
        "parent_id": region.parent_id,
        "distance_km": round(haversine_km(lat, lng, region.latitude, region.longitude), 2),
    }
