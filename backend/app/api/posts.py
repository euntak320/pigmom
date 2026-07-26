from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db import get_session
from app.models import GroupMembership, Post, User

router = APIRouter(prefix="/posts", tags=["posts"])


class CreatePostRequest(BaseModel):
    group_id: int
    title: str
    body: str
    academy_id: int | None = None


class UpdatePostRequest(BaseModel):
    title: str | None = None
    body: str | None = None


def _serialize(post: Post, nickname: str | None = None) -> dict:
    return {
        "id": post.id,
        "author_id": post.author_id,
        "author_nickname": nickname,
        "group_id": post.group_id,
        "academy_id": post.academy_id,
        "title": post.title,
        "body": post.body,
        "created_at": post.created_at.isoformat(),
        "updated_at": post.updated_at.isoformat(),
    }


def _nicknames(session: Session, author_ids: list[int]) -> dict[int, str]:
    if not author_ids:
        return {}
    stmt = select(User.id, User.nickname).where(User.id.in_(author_ids))
    return dict(session.execute(stmt).all())


def _is_group_member(session: Session, group_id: int, user_id: int) -> bool:
    membership = session.scalar(
        select(GroupMembership).where(
            GroupMembership.group_id == group_id, GroupMembership.user_id == user_id
        )
    )
    return membership is not None


@router.get("")
def list_posts(
    group_id: int | None = None,
    academy_id: int | None = None,
    limit: int = Query(default=24, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    session: Session = Depends(get_session),
):
    stmt = select(Post)
    if group_id is not None:
        stmt = stmt.where(Post.group_id == group_id)
    if academy_id is not None:
        stmt = stmt.where(Post.academy_id == academy_id)

    total = session.scalar(select(func.count()).select_from(stmt.subquery()))

    stmt = stmt.order_by(Post.created_at.desc(), Post.id.desc())
    posts = session.scalars(stmt.limit(limit).offset(offset)).all()
    nicknames = _nicknames(session, [p.author_id for p in posts])
    return {
        "total": total,
        "items": [_serialize(p, nicknames.get(p.author_id)) for p in posts],
    }


@router.post("")
def create_post(
    body: CreatePostRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    if not _is_group_member(session, body.group_id, user.id):
        raise HTTPException(status_code=403, detail="not a member of this group")

    post = Post(
        author_id=user.id,
        group_id=body.group_id,
        academy_id=body.academy_id,
        title=body.title,
        body=body.body,
    )
    session.add(post)
    session.commit()
    session.refresh(post)
    return _serialize(post, user.nickname)


@router.get("/{post_id}")
def get_post(post_id: int, session: Session = Depends(get_session)):
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="post not found")
    author = session.get(User, post.author_id)
    return _serialize(post, author.nickname if author else None)


@router.patch("/{post_id}")
def update_post(
    post_id: int,
    body: UpdatePostRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="post not found")
    if post.author_id != user.id:
        raise HTTPException(status_code=403, detail="not the author of this post")

    if body.title is not None:
        post.title = body.title
    if body.body is not None:
        post.body = body.body

    session.commit()
    session.refresh(post)
    return _serialize(post)


@router.delete("/{post_id}")
def delete_post(
    post_id: int,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="post not found")
    if post.author_id != user.id:
        raise HTTPException(status_code=403, detail="not the author of this post")

    session.delete(post)
    session.commit()
    return {"status": "ok"}
