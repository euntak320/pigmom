from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class User(Base):
    __tablename__ = "users"
    __table_args__ = (UniqueConstraint("oauth_provider", "oauth_sub"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str | None] = mapped_column(String(255), unique=True)
    nickname: Mapped[str] = mapped_column(String(100))
    profile_image_url: Mapped[str | None] = mapped_column(String(500))

    oauth_provider: Mapped[str] = mapped_column(String(20))  # google / kakao
    oauth_sub: Mapped[str] = mapped_column(String(255))  # provider가 발급한 고유 id

    home_region_id: Mapped[int | None] = mapped_column(ForeignKey("regions.id"))

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
