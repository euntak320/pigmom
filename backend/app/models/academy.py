from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class Academy(Base):
    __tablename__ = "academies"

    id: Mapped[int] = mapped_column(primary_key=True)
    aca_asnum: Mapped[str | None] = mapped_column(String(50), unique=True)  # 학원지정번호 (원본 ID)
    name: Mapped[str] = mapped_column(String(200))                           # ACA_NM
    region_id: Mapped[int] = mapped_column(ForeignKey("regions.id"))

    # 등록 정보
    registration_status: Mapped[str | None] = mapped_column(String(50))      # REG_STTUS_NM
    is_dormitory: Mapped[bool | None] = mapped_column(Boolean)               # BRHS_ACA_YN

    # 교습 정보 (공시 정량)
    capacity: Mapped[int | None]                                              # TOFOR_SMTOT
    instructor_count: Mapped[int | None]
    field_name: Mapped[str | None] = mapped_column(String(100))              # REALM_SC_NM
    series_name: Mapped[str | None] = mapped_column(String(100))             # LE_ORD_NM
    course_name: Mapped[str | None] = mapped_column(String(200))             # LE_CRSE_NM

    # 수강료 (공시 원문 그대로 저장 — "월 300,000원" 형태)
    tuition_fee_raw: Mapped[str | None] = mapped_column(String(500))         # PSNBY_THCC_CNTNT
    tuition_disclosed: Mapped[bool | None] = mapped_column(Boolean)          # THCC_OTHBC_YN

    # 주소
    road_address: Mapped[str | None] = mapped_column(String(300))            # FA_RDNMA
