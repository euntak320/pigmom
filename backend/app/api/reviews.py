from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Academy, Review

router = APIRouter(prefix="/academies", tags=["reviews"])


class CreateReviewRequest(BaseModel):
    author_name: str = Field(min_length=1, max_length=50)
    rating: float
    body: str = Field(min_length=1)

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, value: float) -> float:
        if value < 1 or value > 5 or (value * 2) % 1 != 0:
            raise ValueError("rating must be between 1 and 5 in 0.5 increments")
        return value


def _serialize(review: Review) -> dict:
    return {
        "id": review.id,
        "academy_id": review.academy_id,
        "author_name": review.author_name,
        "rating": review.rating,
        "body": review.body,
        "created_at": review.created_at.isoformat(),
    }


@router.get("/{academy_id}/reviews")
def list_reviews(academy_id: int, session: Session = Depends(get_session)):
    academy = session.get(Academy, academy_id)
    if academy is None:
        raise HTTPException(status_code=404, detail="academy not found")

    stmt = select(Review).where(Review.academy_id == academy_id).order_by(Review.created_at.desc())
    reviews = session.scalars(stmt).all()
    return [_serialize(r) for r in reviews]


@router.post("/{academy_id}/reviews")
def create_review(
    academy_id: int,
    body: CreateReviewRequest,
    session: Session = Depends(get_session),
):
    academy = session.get(Academy, academy_id)
    if academy is None:
        raise HTTPException(status_code=404, detail="academy not found")

    review = Review(
        academy_id=academy_id,
        author_name=body.author_name.strip(),
        rating=body.rating,
        body=body.body.strip(),
    )
    session.add(review)
    session.commit()
    session.refresh(review)
    return _serialize(review)
