from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # extra="ignore": .env에 앱 설정 외의 변수(배포 스크립트용 등)가 있어도 무시한다.
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://academy:academy@localhost:5432/academy"
    neis_api_key: str = "sample"  # open.neis.go.kr 발급 키로 교체
    cors_origins: list[str] = [
        "http://localhost:3000",  # 돼지엄마 프론트 개발 서버
        "http://localhost:3100",  # 다니고(academy-compare-web) 프론트 개발 서버
        "http://localhost:3300",  # 다니고 정적 export(out/) 로컬 미리보기
    ]

    frontend_base_url: str = "http://localhost:3000"

    jwt_secret_key: str = "dev-secret-change-me"  # 프로덕션에서는 반드시 .env로 교체
    jwt_algorithm: str = "HS256"
    jwt_expires_minutes: int = 60 * 24 * 14  # 2주
    cookie_secure: bool = False  # 프로덕션(HTTPS)에서는 True
    # 프론트와 백엔드 도메인이 다르면(예: 닷홈 + Render) "none"으로 설정해야
    # 브라우저가 크로스 사이트 fetch에 쿠키를 실어 보낸다. none은 cookie_secure=True 필수.
    cookie_samesite: str = "lax"

    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = "http://localhost:8000/auth/google/callback"

    kakao_client_id: str = ""
    kakao_client_secret: str = ""
    kakao_redirect_uri: str = "http://localhost:8000/auth/kakao/callback"

    # 네이버 클라우드 플랫폼 Maps(Geocoding) — console.ncloud.com 의 Application 인증 정보
    naver_maps_client_id: str = ""
    naver_maps_client_secret: str = ""


settings = Settings()
