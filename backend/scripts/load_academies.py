"""
학원정보공시 데이터 로더 — NEIS Open API (AcaInsTiInfo)

사용법:
    python -m scripts.load_academies [--codes B10 C10 ...] [--page-size 1000]

옵션:
    --codes     수집할 시도교육청 코드 (기본: 전체)
    --page-size 페이지당 레코드 수 (기본: 1000, 최대: 1000)
"""

import argparse
import sys
import time

import httpx
from sqlalchemy import select

sys.path.insert(0, ".")

from app.config import settings
from app.db import SessionLocal
from app.models import Academy, Region
from scripts.neis_codes import ATPT_CODES

NEIS_URL = "https://open.neis.go.kr/hub/acaInsTiInfo"


def fetch_page(client: httpx.Client, atpt_code: str, page: int, page_size: int) -> list[dict]:
    resp = client.get(
        NEIS_URL,
        params={
            "KEY": settings.neis_api_key,
            "Type": "json",
            "pIndex": page,
            "pSize": page_size,
            "ATPT_OFCDC_SC_CODE": atpt_code,
        },
        timeout=30,
    )
    resp.raise_for_status()
    body = resp.json()

    # 에러 응답 처리
    if "RESULT" in body:
        code = body["RESULT"].get("CODE", "")
        if code == "INFO-200":  # 데이터 없음 — 정상 종료
            return []
        raise RuntimeError(f"NEIS API 오류: {body['RESULT']}")

    return body.get("acaInsTiInfo", [{}])[1].get("row", [])


def get_or_create_region(session, name: str, level: str, parent_id: int | None) -> int:
    stmt = select(Region).where(Region.name == name, Region.level == level)
    region = session.scalars(stmt).first()
    if region is None:
        region = Region(name=name, level=level, parent_id=parent_id)
        session.add(region)
        session.flush()
    return region.id


def parse_bool(val: str) -> bool | None:
    if val in ("Y", "y"):
        return True
    if val in ("N", "n"):
        return False
    return None


def load_atpt(session, client: httpx.Client, atpt_code: str, page_size: int) -> int:
    sido_name = ATPT_CODES[atpt_code]
    sido_id = get_or_create_region(session, sido_name, "sido", None)

    page = 1
    total = 0
    while True:
        rows = fetch_page(client, atpt_code, page, page_size)
        if not rows:
            break

        for row in rows:
            # 시/군/구 — 행정구역명에서 추출 (예: "서울특별시 강남구")
            admst = (row.get("ADMST_ZONE_NM") or "").strip()
            sigungu_name = admst.split()[-1] if admst else "기타"
            sigungu_id = get_or_create_region(session, sigungu_name, "sigungu", sido_id)

            def s(val) -> str | None:
                return (val or "").strip() or None

            aca_asnum = s(row.get("ACA_ASNUM"))
            if aca_asnum:
                existing = session.scalars(
                    select(Academy).where(Academy.aca_asnum == aca_asnum)
                ).first()
                if existing:
                    continue  # 이미 적재된 학원은 건너뜀

            academy = Academy(
                aca_asnum=aca_asnum,
                name=s(row.get("ACA_NM")) or "",
                region_id=sigungu_id,
                registration_status=s(row.get("REG_STTUS_NM")),
                capacity=row.get("TOFOR_SMTOT") or None,
                field_name=s(row.get("REALM_SC_NM")),
                series_name=s(row.get("LE_ORD_NM")),
                course_name=s(row.get("LE_CRSE_NM")),
                tuition_fee_raw=s(row.get("PSNBY_THCC_CNTNT")),
                tuition_disclosed=parse_bool(row.get("THCC_OTHBC_YN") or ""),
                is_dormitory=parse_bool(row.get("BRHS_ACA_YN") or ""),
                road_address=s(row.get("FA_RDNMA")),
            )
            session.add(academy)
            total += 1

        session.flush()
        print(f"  [{atpt_code}] page {page}: {len(rows)}건 처리")

        if len(rows) < page_size:
            break
        page += 1
        time.sleep(0.2)  # API 부하 방지

    return total


def main() -> None:
    parser = argparse.ArgumentParser(description="NEIS 학원정보 로더")
    parser.add_argument("--codes", nargs="*", default=list(ATPT_CODES.keys()))
    parser.add_argument("--page-size", type=int, default=1000)
    args = parser.parse_args()

    if args.page_size > 1000:
        print("오류: --page-size는 1000을 초과할 수 없습니다 (NEIS API 제한).")
        sys.exit(1)

    invalid = [c for c in args.codes if c not in ATPT_CODES]
    if invalid:
        print(f"알 수 없는 교육청 코드: {invalid}")
        sys.exit(1)

    session = SessionLocal()
    try:
        with httpx.Client() as client:
            for code in args.codes:
                print(f"\n{ATPT_CODES[code]} ({code}) 수집 시작")
                n = load_atpt(session, client, code, args.page_size)
                print(f"  → {n}건 적재")
        session.commit()
        print("\n완료: 커밋 성공")
    except Exception as e:
        session.rollback()
        print(f"오류 발생, 롤백: {e}")
        raise
    finally:
        session.close()


if __name__ == "__main__":
    main()
