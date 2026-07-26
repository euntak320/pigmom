import httpx
from fastapi import APIRouter, HTTPException

from app.config import settings

router = APIRouter(tags=["geocode"])

NAVER_GEOCODE_URL = "https://maps.apigw.ntruss.com/map-geocode/v2/geocode"


@router.get("/geocode")
async def geocode(query: str):
    """지역/주소 문자열을 네이버 지오코딩 API로 좌표(lat/lng)로 변환한다."""
    if not settings.naver_maps_client_id or not settings.naver_maps_client_secret:
        raise HTTPException(status_code=503, detail="geocoding not configured")

    async with httpx.AsyncClient() as client:
        resp = await client.get(
            NAVER_GEOCODE_URL,
            params={"query": query},
            headers={
                "X-NCP-APIGW-API-KEY-ID": settings.naver_maps_client_id,
                "X-NCP-APIGW-API-KEY": settings.naver_maps_client_secret,
            },
            timeout=10,
        )

    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail="geocoding upstream error")

    addresses = resp.json().get("addresses", [])
    if not addresses:
        raise HTTPException(status_code=404, detail="no geocoding result")

    return {"lat": float(addresses[0]["y"]), "lng": float(addresses[0]["x"])}
