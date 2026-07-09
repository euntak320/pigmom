import { NextRequest, NextResponse } from "next/server";

const NAVER_GEOCODE_URL = "https://maps.apigw.ntruss.com/map-geocode/v2/geocode";

// 지역명(예: "서울특별시 강남구") -> 위경도 변환. 학원 개별 핀이 아니라
// 지도 중심 이동에만 쓰이므로 요청 빈도가 낮다 — 시크릿은 서버에서만 사용한다.
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("query");
  if (!query) {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;
  const clientSecret = process.env.NAVER_MAP_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: "naver maps credentials are not configured" }, { status: 500 });
  }

  const url = `${NAVER_GEOCODE_URL}?query=${encodeURIComponent(query)}`;
  const res = await fetch(url, {
    headers: {
      "x-ncp-apigw-api-key-id": clientId,
      "x-ncp-apigw-api-key": clientSecret,
    },
    // 지역 중심 좌표는 자주 바뀌지 않으니 짧게 캐시한다.
    next: { revalidate: 60 * 60 * 24 },
  });

  if (!res.ok) {
    return NextResponse.json({ error: "geocode request failed" }, { status: 502 });
  }

  const data = await res.json();
  const first = data?.addresses?.[0];
  if (!first) {
    return NextResponse.json({ error: "no match" }, { status: 404 });
  }

  return NextResponse.json({ lat: Number(first.y), lng: Number(first.x) });
}
