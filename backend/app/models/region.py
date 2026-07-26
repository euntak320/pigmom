from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base


class Region(Base):
    __tablename__ = "regions"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    level: Mapped[str] = mapped_column(String(20))  # sido / sigungu / dong
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("regions.id"))
    # 지역 중심 좌표 — scripts/geocode_regions.py 로 백필. "근처에서 찾기"에 사용.
    latitude: Mapped[float | None] = mapped_column()
    longitude: Mapped[float | None] = mapped_column()

    parent: Mapped["Region | None"] = relationship(remote_side=[id])
