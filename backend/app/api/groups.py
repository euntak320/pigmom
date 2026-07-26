from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db import get_session
from app.models import Group, GroupMembership, Region, User

router = APIRouter(prefix="/groups", tags=["groups"])


class JoinGroupRequest(BaseModel):
    region_id: int


def _serialize(group: Group) -> dict:
    return {
        "id": group.id,
        "region_id": group.region_id,
        "name": group.name,
        "created_at": group.created_at.isoformat(),
    }


def _get_or_create_group(session: Session, region_id: int) -> Group:
    group = session.scalar(select(Group).where(Group.region_id == region_id))
    if group is not None:
        return group

    region = session.get(Region, region_id)
    if region is None:
        raise HTTPException(status_code=404, detail="region not found")

    group = Group(region_id=region_id, name=f"{region.name} 모임")
    session.add(group)
    session.flush()
    return group


@router.post("/join")
def join_group(
    body: JoinGroupRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    group = _get_or_create_group(session, body.region_id)

    membership = session.scalar(
        select(GroupMembership).where(
            GroupMembership.group_id == group.id, GroupMembership.user_id == user.id
        )
    )
    if membership is None:
        session.add(GroupMembership(group_id=group.id, user_id=user.id))

    session.commit()
    session.refresh(group)
    return _serialize(group)


@router.post("/{group_id}/leave")
def leave_group(
    group_id: int,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    group = session.get(Group, group_id)
    if group is None:
        raise HTTPException(status_code=404, detail="group not found")

    membership = session.scalar(
        select(GroupMembership).where(
            GroupMembership.group_id == group_id, GroupMembership.user_id == user.id
        )
    )
    if membership is not None:
        session.delete(membership)
        session.commit()
    return {"status": "ok"}


@router.get("/by-region/{region_id}")
def get_group_by_region(region_id: int, session: Session = Depends(get_session)):
    """지역의 게시판(그룹) 조회. 아직 아무도 가입하지 않았으면 404 — 글이 없다는 뜻."""
    group = session.scalar(select(Group).where(Group.region_id == region_id))
    if group is None:
        raise HTTPException(status_code=404, detail="group not found")
    return _serialize(group)


@router.get("/mine")
def list_my_groups(
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    stmt = (
        select(Group)
        .join(GroupMembership, GroupMembership.group_id == Group.id)
        .where(GroupMembership.user_id == user.id)
    )
    groups = session.scalars(stmt).all()
    return [_serialize(g) for g in groups]
