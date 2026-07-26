import secrets

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.auth.jwt import COOKIE_NAME, create_access_token
from app.auth.oauth import (
    build_authorize_url,
    exchange_code_for_token,
    fetch_userinfo,
    normalize_profile,
)
from app.config import settings
from app.db import get_session
from app.models import User

router = APIRouter(prefix="/auth", tags=["auth"])

STATE_COOKIE_NAME = "oauth_state"
PROVIDERS = {"google", "kakao"}


def _serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "nickname": user.nickname,
        "email": user.email,
        "profile_image_url": user.profile_image_url,
        "home_region_id": user.home_region_id,
    }


def _require_known_provider(provider: str) -> None:
    if provider not in PROVIDERS:
        raise HTTPException(status_code=404, detail="unknown oauth provider")


@router.get("/{provider}/login")
def login(provider: str):
    _require_known_provider(provider)
    state = secrets.token_urlsafe(24)
    response = RedirectResponse(build_authorize_url(provider, state))
    response.set_cookie(STATE_COOKIE_NAME, state, httponly=True, samesite="lax", max_age=600)
    return response


@router.get("/{provider}/callback")
async def callback(
    provider: str,
    code: str,
    state: str,
    request: Request,
    session: Session = Depends(get_session),
):
    _require_known_provider(provider)

    expected_state = request.cookies.get(STATE_COOKIE_NAME)
    if not expected_state or expected_state != state:
        raise HTTPException(status_code=400, detail="invalid oauth state")

    async with httpx.AsyncClient() as http_client:
        token_response = await exchange_code_for_token(provider, code, http_client)
        access_token = token_response.get("access_token")
        if not access_token:
            raise HTTPException(status_code=502, detail="oauth token exchange failed")

        raw_userinfo = await fetch_userinfo(provider, access_token, http_client)

    profile = normalize_profile(provider, raw_userinfo)

    user = session.scalar(
        select(User).where(User.oauth_provider == profile.provider, User.oauth_sub == profile.sub)
    )
    if user is None:
        user = User(
            oauth_provider=profile.provider,
            oauth_sub=profile.sub,
            email=profile.email,
            nickname=profile.nickname,
            profile_image_url=profile.avatar_url,
        )
        session.add(user)
    else:
        user.nickname = profile.nickname
        user.email = profile.email
        user.profile_image_url = profile.avatar_url
    session.commit()
    session.refresh(user)

    jwt_token = create_access_token(user.id)
    response = RedirectResponse(settings.frontend_base_url)
    response.set_cookie(
        COOKIE_NAME,
        jwt_token,
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
        max_age=settings.jwt_expires_minutes * 60,
    )
    response.delete_cookie(STATE_COOKIE_NAME)
    return response


@router.post("/logout")
def logout():
    response = JSONResponse({"status": "ok"})
    response.delete_cookie(
        COOKIE_NAME,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
    )
    return response


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return _serialize_user(user)
