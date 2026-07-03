from unittest.mock import AsyncMock

from fastapi.testclient import TestClient

from app.auth.jwt import COOKIE_NAME, create_access_token
from app.db import SessionLocal
from app.main import app
from app.models import User

client = TestClient(app)


def _delete_user_by_sub(oauth_sub: str) -> None:
    session = SessionLocal()
    session.query(User).filter(User.oauth_sub == oauth_sub).delete()
    session.commit()
    session.close()


def test_login_unknown_provider_is_404() -> None:
    resp = client.get("/auth/naver/login", follow_redirects=False)
    assert resp.status_code == 404


def test_login_google_redirects_and_sets_state_cookie() -> None:
    resp = client.get("/auth/google/login", follow_redirects=False)
    assert resp.status_code in (302, 303, 307)
    assert resp.headers["location"].startswith("https://accounts.google.com/")
    assert "oauth_state" in resp.cookies


def test_callback_rejects_mismatched_state() -> None:
    client.cookies.set("oauth_state", "expected-state")
    try:
        resp = client.get(
            "/auth/google/callback",
            params={"code": "irrelevant", "state": "wrong-state"},
            follow_redirects=False,
        )
        assert resp.status_code == 400
    finally:
        client.cookies.clear()


def test_callback_happy_path_creates_user_and_sets_session_cookie(monkeypatch) -> None:
    monkeypatch.setattr(
        "app.api.auth.exchange_code_for_token",
        AsyncMock(return_value={"access_token": "fake-token"}),
    )
    monkeypatch.setattr(
        "app.api.auth.fetch_userinfo",
        AsyncMock(
            return_value={
                "sub": "google-callback-sub",
                "email": "callback@example.com",
                "name": "콜백엄마",
                "picture": "http://x/pic.png",
            }
        ),
    )

    client.cookies.set("oauth_state", "matching-state")
    try:
        resp = client.get(
            "/auth/google/callback",
            params={"code": "some-code", "state": "matching-state"},
            follow_redirects=False,
        )
        assert resp.status_code in (302, 303, 307)
        assert COOKIE_NAME in resp.cookies

        session = SessionLocal()
        user = session.query(User).filter(User.oauth_sub == "google-callback-sub").one()
        assert user.nickname == "콜백엄마"
        assert user.email == "callback@example.com"
        session.close()
    finally:
        client.cookies.clear()
        _delete_user_by_sub("google-callback-sub")


def test_me_without_cookie_is_401() -> None:
    client.cookies.clear()
    resp = client.get("/auth/me")
    assert resp.status_code == 401


def test_me_with_valid_cookie_returns_profile() -> None:
    session = SessionLocal()
    user = User(nickname="내정보테스트", oauth_provider="kakao", oauth_sub="me-test-sub")
    session.add(user)
    session.commit()
    session.refresh(user)
    user_id = user.id
    session.close()

    try:
        token = create_access_token(user_id)
        client.cookies.set(COOKIE_NAME, token)
        resp = client.get("/auth/me")
        assert resp.status_code == 200
        assert resp.json()["nickname"] == "내정보테스트"
    finally:
        client.cookies.clear()
        session = SessionLocal()
        session.query(User).filter(User.id == user_id).delete()
        session.commit()
        session.close()


def test_logout_clears_cookie() -> None:
    resp = client.post("/auth/logout")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}
