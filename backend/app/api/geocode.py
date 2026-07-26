import httpx
from fastapi import APIRouter, HTTPException

from app.geo import geocode_address, geocoding_configured

router = APIRouter(tags=["geocode"])


@router.get("/geocode")
def geocode(query: str):
    """지역/주소 문자열을 네이버 지오코딩 API로 좌표(lat/lng)로 변환한다."""
    if not geocoding_configured():
        raise HTTPException(status_code=503, detail="geocoding not configured")

    try:
        with httpx.Client() as client:
            point = geocode_address(query, client)
    except httpx.HTTPStatusError as exc:
        # 상류 상태 코드를 그대로 노출한다 — 401(키 오류)과 429(한도 초과)를 구분하기 위함.
        raise HTTPException(
            status_code=502, detail=f"geocoding upstream error ({exc.response.status_code})"
        )
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="geocoding upstream error")

    if point is None:
        raise HTTPException(status_code=404, detail="no geocoding result")

    lat, lng = point
    return {"lat": lat, "lng": lng}
