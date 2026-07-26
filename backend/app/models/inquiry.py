from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class Inquiry(Base):
    __tablename__ = "inquiries"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))  # 비로그인 접수 허용
    category: Mapped[str] = mapped_column(String(30))  # correction / general / partnership
    academy_id: Mapped[int | None] = mapped_column(ForeignKey("academies.id"))  # 정보 정정 대상
    email: Mapped[str | None] = mapped_column(String(255))  # 답변받을 이메일(선택)
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), server_default="received")  # received / in_progress / done

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
