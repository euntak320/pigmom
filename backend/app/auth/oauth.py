from dataclasses import dataclass
from typing import Any

import httpx

from app.config import settings


@dataclass(frozen=True)
class ProviderConfig:
    name: str
    authorize_url: str
    token_url: str
    userinfo_url: str
    client_id: str
    client_secret: str
    redirect_uri: str
    scope: str


@dataclass(frozen=True)
class NormalizedProfile:
    provider: str
    sub: str
    email: str | None
    nickname: str
    avatar_url: str | None


def _google_config() -> ProviderConfig:
    return ProviderConfig(
        name="google",
        authorize_url="https://accounts.google.com/o/oauth2/v2/auth",
        token_url="https://oauth2.googleapis.com/token",
        userinfo_url="https://openidconnect.googleapis.com/v1/userinfo",
        client_id=settings.google_client_id,
        client_secret=settings.google_client_secret,
        redirect_uri=settings.google_redirect_uri,
        scope="openid email profile",
    )


def _kakao_config() -> ProviderConfig:
    return ProviderConfig(
        name="kakao",
        authorize_url="https://kauth.kakao.com/oauth/authorize",
        token_url="https://kauth.kakao.com/oauth/token",
        userinfo_url="https://kapi.kakao.com/v2/user/me",
        client_id=settings.kakao_client_id,
        client_secret=settings.kakao_client_secret,
        redirect_uri=settings.kakao_redirect_uri,
        # 카카오는 구글(공백)과 달리 scope를 쉼표로 구분한다.
        # account_email은 비즈 앱 전환을 해야 동의항목으로 켤 수 있어 제외했다.
        # 비즈 앱 전환 후에는 ",account_email"을 다시 붙이면 된다.
        scope="profile_nickname,profile_image",
    )


PROVIDERS: dict[str, ProviderConfig] = {}


def get_provider_config(provider: str) -> ProviderConfig:
    builders = {"google": _google_config, "kakao": _kakao_config}
    if provider not in builders:
        raise ValueError(f"unknown oauth provider: {provider}")
    return builders[provider]()


def build_authorize_url(provider: str, state: str) -> str:
    config = get_provider_config(provider)
    params = {
        "client_id": config.client_id,
        "redirect_uri": config.redirect_uri,
        "response_type": "code",
        "scope": config.scope,
        "state": state,
    }
    query = "&".join(f"{key}={value}" for key, value in params.items())
    return f"{config.authorize_url}?{query}"


async def exchange_code_for_token(
    provider: str, code: str, http_client: httpx.AsyncClient
) -> dict[str, Any]:
    config = get_provider_config(provider)
    response = await http_client.post(
        config.token_url,
        data={
            "grant_type": "authorization_code",
            "client_id": config.client_id,
            "client_secret": config.client_secret,
            "redirect_uri": config.redirect_uri,
            "code": code,
        },
        headers={"Accept": "application/json"},
    )
    response.raise_for_status()
    return response.json()


async def fetch_userinfo(
    provider: str, access_token: str, http_client: httpx.AsyncClient
) -> dict[str, Any]:
    config = get_provider_config(provider)
    response = await http_client.get(
        config.userinfo_url,
        headers={"Authorization": f"Bearer {access_token}"},
    )
    response.raise_for_status()
    return response.json()


def normalize_profile(provider: str, raw_userinfo: dict[str, Any]) -> NormalizedProfile:
    if provider == "google":
        return NormalizedProfile(
            provider="google",
            sub=raw_userinfo["sub"],
            email=raw_userinfo.get("email"),
            nickname=raw_userinfo.get("name") or raw_userinfo.get("email", "돼지엄마"),
            avatar_url=raw_userinfo.get("picture"),
        )
    if provider == "kakao":
        account = raw_userinfo.get("kakao_account", {})
        profile = account.get("profile", {})
        return NormalizedProfile(
            provider="kakao",
            sub=str(raw_userinfo["id"]),
            email=account.get("email"),
            nickname=profile.get("nickname", "돼지엄마"),
            avatar_url=profile.get("profile_image_url"),
        )
    raise ValueError(f"unknown oauth provider: {provider}")
