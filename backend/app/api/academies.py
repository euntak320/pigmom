from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Academy

router = APIRouter(prefix="/academies", tags=["academies"])

SORTABLE = {"capacity", "instructor_count"}


@router.get("")
def list_academies(
    region_id: int | None = None,
    sort_by: str | None = None,
    session: Session = Depends(get_session),
):
    stmt = select(Academy)
    if region_id is not None:
        stmt = stmt.where(Academy.region_id == region_id)
    if sort_by in SORTABLE:
        stmt = stmt.order_by(getattr(Academy, sort_by))
    academies = session.scalars(stmt).all()
    return [
        {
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
        }
        for a in academies
    ]
