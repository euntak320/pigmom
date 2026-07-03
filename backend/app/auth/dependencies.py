from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.auth.jwt import COOKIE_NAME, decode_access_token
from app.db import get_session
from app.models import User


def get_current_user(request: Request, session: Session = Depends(get_session)) -> User:
    token = request.cookies.get(COOKIE_NAME)
    user_id = decode_access_token(token) if token else None
    if user_id is None:
        raise HTTPException(status_code=401, detail="not authenticated")

    user = session.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="not authenticated")
    return user


def get_current_user_optional(
    request: Request, session: Session = Depends(get_session)
) -> User | None:
    token = request.cookies.get(COOKIE_NAME)
    user_id = decode_access_token(token) if token else None
    if user_id is None:
        return None
    return session.get(User, user_id)
