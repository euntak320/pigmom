from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_current_user_optional
from app.db import get_session
from app.models import Academy, Inquiry, User

router = APIRouter(prefix="/inquiries", tags=["inquiries"])

CATEGORIES = {"correction", "general", "partnership"}


class CreateInquiryRequest(BaseModel):
    category: str
    title: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1)
    email: str | None = Field(default=None, max_length=255)
    academy_id: int | None = None

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str | None) -> str | None:
        if value is None or value.strip() == "":
            return None
        value = value.strip()
        if "@" not in value or value.startswith("@") or value.endswith("@"):
            raise ValueError("invalid email")
        return value


def _serialize(inquiry: Inquiry) -> dict:
    return {
        "id": inquiry.id,
        "category": inquiry.category,
        "academy_id": inquiry.academy_id,
        "email": inquiry.email,
        "title": inquiry.title,
        "body": inquiry.body,
        "status": inquiry.status,
        "created_at": inquiry.created_at.isoformat(),
    }


@router.post("")
def create_inquiry(
    body: CreateInquiryRequest,
    session: Session = Depends(get_session),
    user: User | None = Depends(get_current_user_optional),
):
    if body.category not in CATEGORIES:
        raise HTTPException(status_code=422, detail="invalid category")
    if body.academy_id is not None and session.get(Academy, body.academy_id) is None:
        raise HTTPException(status_code=404, detail="academy not found")

    inquiry = Inquiry(
        user_id=user.id if user else None,
        category=body.category,
        academy_id=body.academy_id,
        email=body.email,
        title=body.title.strip(),
        body=body.body.strip(),
    )
    session.add(inquiry)
    session.commit()
    session.refresh(inquiry)
    return _serialize(inquiry)


@router.get("/me")
def list_my_inquiries(
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
):
    stmt = (
        select(Inquiry).where(Inquiry.user_id == user.id).order_by(Inquiry.created_at.desc())
    )
    return [_serialize(i) for i in session.scalars(stmt).all()]
