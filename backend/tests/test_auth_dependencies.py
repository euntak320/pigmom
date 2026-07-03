from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

from app.auth.dependencies import get_current_user, get_current_user_optional
from app.auth.jwt import COOKIE_NAME, create_access_token
from app.db import SessionLocal
from app.models import User

_app = FastAPI()


@_app.get("/whoami")
def whoami(user: User = Depends(get_current_user)) -> dict:
    return {"id": user.id, "nickname": user.nickname}


@_app.get("/whoami-optional")
def whoami_optional(user: User | None = Depends(get_current_user_optional)) -> dict:
    return {"id": user.id if user else None}


client = TestClient(_app)


def _make_user() -> User:
    session = SessionLocal()
    user = User(nickname="테스트유저", oauth_provider="google", oauth_sub="dep-test-sub")
    session.add(user)
    session.commit()
    session.refresh(user)
    session.close()
    return user


def test_get_current_user_with_valid_cookie() -> None:
    user = _make_user()
    try:
        token = create_access_token(user.id)
        client.cookies.set(COOKIE_NAME, token)
        response = client.get("/whoami")
        assert response.status_code == 200
        assert response.json() == {"id": user.id, "nickname": "테스트유저"}
    finally:
        client.cookies.clear()
        session = SessionLocal()
        session.query(User).filter(User.id == user.id).delete()
        session.commit()
        session.close()


def test_get_current_user_without_cookie_is_401() -> None:
    client.cookies.clear()
    response = client.get("/whoami")
    assert response.status_code == 401


def test_get_current_user_optional_without_cookie_is_none() -> None:
    client.cookies.clear()
    response = client.get("/whoami-optional")
    assert response.status_code == 200
    assert response.json() == {"id": None}
