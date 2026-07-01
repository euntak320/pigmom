from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    database_url: str = "postgresql+psycopg://academy:academy@localhost:5432/academy"
    neis_api_key: str = "sample"  # open.neis.go.kr 발급 키로 교체


settings = Settings()
