from datetime import timedelta

import jwt as pyjwt

from app.auth.jwt import COOKIE_NAME, create_access_token, decode_access_token
from app.config import settings


def test_create_and_decode_access_token_roundtrip() -> None:
    token = create_access_token(user_id=42)
    assert decode_access_token(token) == 42


def test_decode_access_token_rejects_garbage() -> None:
    assert decode_access_token("not-a-jwt") is None


def test_decode_access_token_rejects_expired_token() -> None:
    from datetime import datetime, timezone

    now = datetime.now(timezone.utc)
    expired_payload = {"sub": "42", "iat": now - timedelta(days=1), "exp": now - timedelta(hours=1)}
    expired_token = pyjwt.encode(
        expired_payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
    )
    assert decode_access_token(expired_token) is None


def test_decode_access_token_rejects_wrong_signature() -> None:
    token = pyjwt.encode({"sub": "42"}, "wrong-secret", algorithm=settings.jwt_algorithm)
    assert decode_access_token(token) is None


def test_cookie_name_is_stable() -> None:
    assert COOKIE_NAME == "access_token"
