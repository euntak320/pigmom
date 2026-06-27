from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://academy:academy@localhost:5432/academy"

    class Config:
        env_file = ".env"


settings = Settings()
