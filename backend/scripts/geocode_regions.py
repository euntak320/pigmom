"""지역(시/군/구·시/도) 중심 좌표 백필 — 네이버 지오코딩 API

사용법:
    python -m scripts.geocode_regions

이미 좌표가 있는 지역은 건너뛰므로 여러 번 실행해도 안전하다.
NAVER_MAPS_CLIENT_ID / NAVER_MAPS_CLIENT_SECRET 이 .env 에 있어야 한다.
"""

import sys
import time

import httpx
from sqlalchemy import select

sys.path.insert(0, ".")

from app.config import settings
from app.db import SessionLocal
from app.models import Region

NAVER_GEOCODE_URL = "https://maps.apigw.ntruss.com/map-geocode/v2/geocode"


def geocode(client: httpx.Client, query: str) -> tuple[float, float] | None:
    resp = client.get(
        NAVER_GEOCODE_URL,
        params={"query": query},
        headers={
            "X-NCP-APIGW-API-KEY-ID": settings.naver_maps_client_id,
            "X-NCP-APIGW-API-KEY": settings.naver_maps_client_secret,
        },
        timeout=10,
    )
    resp.raise_for_status()
    addresses = resp.json().get("addresses", [])
    if not addresses:
        return None
    return float(addresses[0]["y"]), float(addresses[0]["x"])


def main() -> None:
    if not settings.naver_maps_client_id or not settings.naver_maps_client_secret:
        sys.exit("NAVER_MAPS_CLIENT_ID / NAVER_MAPS_CLIENT_SECRET 설정이 필요합니다.")

    session = SessionLocal()
    regions = session.scalars(
        select(Region).where(Region.level.in_(["sido", "sigungu"]), Region.latitude.is_(None))
    ).all()
    print(f"좌표 없는 지역 {len(regions)}곳 지오코딩 시작")

    ok = failed = 0
    with httpx.Client() as client:
        for region in regions:
            if region.level == "sigungu" and region.parent_id is not None:
                parent = session.get(Region, region.parent_id)
                query = f"{parent.name} {region.name}"
            else:
                query = region.name

            try:
                point = geocode(client, query)
            except httpx.HTTPError as exc:
                print(f"  ! {query}: 요청 실패 ({exc})")
                failed += 1
                continue

            if point is None:
                print(f"  ! {query}: 결과 없음")
                failed += 1
                continue

            region.latitude, region.longitude = point
            ok += 1
            time.sleep(0.05)  # API 과호출 방지

    session.commit()
    session.close()
    print(f"완료: 성공 {ok}, 실패 {failed}")


if __name__ == "__main__":
    main()
