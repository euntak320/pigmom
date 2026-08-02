import asyncio

import httpx

from app.auth.oauth import (
    build_authorize_url,
    exchange_code_for_token,
    fetch_userinfo,
    normalize_profile,
)


def _client_with_handler(handler) -> httpx.AsyncClient:
    return httpx.AsyncClient(transport=httpx.MockTransport(handler))


def test_build_authorize_url_contains_state_and_client_id() -> None:
    url = build_authorize_url("google", state="abc123")
    assert "state=abc123" in url
    assert url.startswith("https://accounts.google.com/o/oauth2/v2/auth?")


def test_build_authorize_url_kakao_scope_is_comma_separated() -> None:
    # 카카오 인가 API는 scope를 쉼표로 구분한다. 공백이면 KOE205(동의항목 미설정)가 난다.
    url = build_authorize_url("kakao", state="abc123")
    assert url.startswith("https://kauth.kakao.com/oauth/authorize?")
    assert "scope=profile_nickname,profile_image" in url


def test_exchange_code_for_token_google() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.host == "oauth2.googleapis.com"
        return httpx.Response(200, json={"access_token": "fake-google-token"})

    async def run() -> dict:
        async with _client_with_handler(handler) as client:
            return await exchange_code_for_token("google", "some-code", client)

    result = asyncio.run(run())
    assert result["access_token"] == "fake-google-token"


def test_fetch_userinfo_and_normalize_google() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers["Authorization"] == "Bearer fake-google-token"
        return httpx.Response(
            200,
            json={
                "sub": "google-123",
                "email": "mom@example.com",
                "name": "역삼동엄마",
                "picture": "http://x/img.png",
            },
        )

    async def run() -> dict:
        async with _client_with_handler(handler) as client:
            return await fetch_userinfo("google", "fake-google-token", client)

    raw = asyncio.run(run())
    profile = normalize_profile("google", raw)
    assert profile.provider == "google"
    assert profile.sub == "google-123"
    assert profile.email == "mom@example.com"
    assert profile.nickname == "역삼동엄마"
    assert profile.avatar_url == "http://x/img.png"


def test_normalize_profile_kakao_nested_shape() -> None:
    raw = {
        "id": 987654321,
        "kakao_account": {
            "email": "mom2@example.com",
            "profile": {"nickname": "돼지엄마", "profile_image_url": "http://x/kakao.png"},
        },
    }
    profile = normalize_profile("kakao", raw)
    assert profile.provider == "kakao"
    assert profile.sub == "987654321"
    assert profile.email == "mom2@example.com"
    assert profile.nickname == "돼지엄마"
    assert profile.avatar_url == "http://x/kakao.png"
