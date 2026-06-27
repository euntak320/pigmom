from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Academy

router = APIRouter(prefix="/academies", tags=["academies"])


@router.get("")
def list_academies(
    region_id: int | None = None,
    sort_by: str | None = None,
    session: Session = Depends(get_session),
):
    stmt = select(Academy)
    if region_id is not None:
        stmt = stmt.where(Academy.region_id == region_id)
    if sort_by in {"tuition_fee", "capacity", "instructor_count"}:
        stmt = stmt.order_by(getattr(Academy, sort_by))
    academies = session.scalars(stmt).all()
    return [
        {
            "id": a.id,
            "name": a.name,
            "region_id": a.region_id,
            "tuition_fee": a.tuition_fee,
            "capacity": a.capacity,
            "instructor_count": a.instructor_count,
        }
        for a in academies
    ]
