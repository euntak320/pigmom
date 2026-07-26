from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db import get_session
from app.models import Comment, GroupMembership, Post, User

posts_router = APIRouter(prefix="/posts", tags=["comments"])
comments_router = APIRouter(prefix="/comments", tags=["comments"])


class CreateCommentRequest(BaseModel):
    body: str


def _serialize(comment: Comment, nickname: str | None = None) -> dict:
    return {
        "id": comment.id,
        "post_id": comment.post_id,
        "author_id": comment.author_id,
        "author_nickname": nickname,
        "body": comment.body,
        "created_at": comment.created_at.isoformat(),
    }


@posts_router.get("/{post_id}/comments")
def list_comments(post_id: int, session: Session = Depends(get_session)):
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="post not found")

    stmt = select(Comment).where(Comment.post_id == post_id).order_by(Comment.created_at)
    comments = session.scalars(stmt).all()
    author_ids = [c.author_id for c in comments]
    nicknames: dict[int, str] = {}
    if author_ids:
        nicknames = dict(
            session.execute(select(User.id, User.nickname).where(User.id.in_(author_ids))).all()
        )
    return [_serialize(c, nicknames.get(c.author_id)) for c in comments]


@posts_router.post("/{post_id}/comments")
def create_comment(
    post_id: int,
    body: CreateCommentRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    post = session.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="post not found")

    membership = session.scalar(
        select(GroupMembership).where(
            GroupMembership.group_id == post.group_id, GroupMembership.user_id == user.id
        )
    )
    if membership is None:
        raise HTTPException(status_code=403, detail="not a member of this group")

    comment = Comment(post_id=post_id, author_id=user.id, body=body.body)
    session.add(comment)
    session.commit()
    session.refresh(comment)
    return _serialize(comment, user.nickname)


@comments_router.delete("/{comment_id}")
def delete_comment(
    comment_id: int,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    comment = session.get(Comment, comment_id)
    if comment is None:
        raise HTTPException(status_code=404, detail="comment not found")
    if comment.author_id != user.id:
        raise HTTPException(status_code=403, detail="not the author of this comment")

    session.delete(comment)
    session.commit()
    return {"status": "ok"}
