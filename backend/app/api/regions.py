from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Region

router = APIRouter(prefix="/regions", tags=["regions"])


@router.get("")
def list_regions(parent_id: int | None = None, session: Session = Depends(get_session)):
    stmt = select(Region).where(Region.parent_id == parent_id)
    regions = session.scalars(stmt).all()
    return [
        {"id": r.id, "name": r.name, "level": r.level, "parent_id": r.parent_id} for r in regions
    ]
