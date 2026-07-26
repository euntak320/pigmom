"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { fetchNearbyAcademies } from "@/lib/api";
import { geocode } from "@/lib/geocode";
import { useCompareCart } from "@/lib/useCompareCart";
import type { NearbyResult } from "@/lib/types";
import AcademyCard from "./AcademyCard";
import styles from "./RegionMap.module.css";

interface NaverLatLng {
  __brand: "naverLatLng";
}

interface NaverPoint {
  __brand: "naverPoint";
}

interface NaverMarker {
  setMap(map: NaverMapInstance | null): void;
}

interface NaverMapInstance {
  setCenter(latlng: NaverLatLng): void;
  setZoom(zoom: number): void;
}

interface NaverMaps {
  Map: new (
    el: HTMLElement,
    options: { center: NaverLatLng; zoom: number },
  ) => NaverMapInstance;
  LatLng: new (lat: number, lng: number) => NaverLatLng;
  Point: new (x: number, y: number) => NaverPoint;
  Marker: new (options: {
    position: NaverLatLng;
    map: NaverMapInstance;
    title?: string;
    zIndex?: number;
    icon?: { content: string; anchor: NaverPoint };
  }) => NaverMarker;
}

declare global {
  interface Window {
    naver?: { maps: NaverMaps };
  }
}

// 서울시청 — 학원 위치가 아직 선택되지 않았을 때 보여주는 기본 중심 좌표.
const DEFAULT_CENTER = { lat: 37.5665, lng: 126.978 };
const DEFAULT_ZOOM = 11;
const REGION_ZOOM = 14;
const NEARBY_ZOOM = 15;

// 지도에는 핀을 여러 개 찍고, 카드로는 가장 가까운 두 곳만 미리 보여준다.
const NEARBY_PIN_COUNT = 6;
const NEARBY_CARD_COUNT = 2;

const NAVER_MAPS_SRC = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}`;

const USER_MARKER_HTML = `<div style="width:18px;height:18px;border-radius:50%;background:#3b82f6;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.4)"></div>`;

const academyMarkerHtml = (label: number) =>
  `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:#17c3a3;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3);color:#fff;font-size:13px;font-weight:700">${label}</div>`;

type NearbyState = { origin: { lat: number; lng: number }; result: NearbyResult };

export default function RegionMap({ regionName }: { regionName: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<NaverMapInstance | null>(null);
  const markersRef = useRef<NaverMarker[]>([]);
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptError, setScriptError] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const [nearby, setNearby] = useState<NearbyState | null>(null);
  const { ids: compareIds, toggle: toggleCompare, max: maxCompare } = useCompareCart();

  const onFindNearby = () => {
    if (!navigator.geolocation) {
      setLocateError("이 브라우저에서는 위치 기능을 사용할 수 없어요.");
      return;
    }
    setLocating(true);
    setLocateError("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const origin = { lat: coords.latitude, lng: coords.longitude };
        try {
          const result = await fetchNearbyAcademies(origin.lat, origin.lng, NEARBY_PIN_COUNT);
          if (result.items.length === 0) {
            setLocateError("근처에서 표시할 학원을 찾지 못했어요.");
          } else {
            setNearby({ origin, result });
          }
        } catch {
          setLocateError("근처 학원을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocateError("위치 권한이 필요해요. 브라우저 주소창의 위치 허용을 눌러 주세요.");
        setLocating(false);
      },
      { timeout: 10000 },
    );
  };

  // 지도 초기화 (스크립트 로드 완료 후 1회)
  useEffect(() => {
    if (!scriptReady || !containerRef.current || !window.naver) return;
    const { naver } = window;
    mapRef.current = new naver.maps.Map(containerRef.current, {
      center: new naver.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
      zoom: DEFAULT_ZOOM,
    });

    // 네이버 지도 SDK는 키 인증에 실패해도 JS 예외를 던지지 않고 컨테이너
    // 안에 자체 에러 문구를 그려 넣는다. 짧게 기다렸다가 그 흔적이 보이면
    // 우리 쪽 placeholder로 대체한다.
    const timer = window.setTimeout(() => {
      const text = containerRef.current?.textContent ?? "";
      if (text.includes("인증") || text.includes("Open API")) {
        setMapFailed(true);
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [scriptReady]);

  // 드롭다운으로 지역을 고르면 내 위치 결과는 지운다 (지도 중심이 서로 충돌하지 않도록).
  useEffect(() => {
    setNearby(null);
  }, [regionName]);

  // 선택된 지역이 바뀔 때마다 지오코딩해서 지도 중심만 이동 (핀은 찍지 않음)
  useEffect(() => {
    if (!scriptReady || !mapRef.current || !window.naver || mapFailed) return;
    const { naver } = window;

    if (!regionName) {
      mapRef.current.setCenter(new naver.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng));
      mapRef.current.setZoom(DEFAULT_ZOOM);
      return;
    }

    let cancelled = false;
    geocode(regionName).then((point) => {
      if (cancelled || !point || !mapRef.current) return;
      mapRef.current.setCenter(new naver.maps.LatLng(point.lat, point.lng));
      mapRef.current.setZoom(REGION_ZOOM);
    });
    return () => {
      cancelled = true;
    };
  }, [scriptReady, regionName, mapFailed]);

  // 내 위치 결과가 생기면 현재 위치와 학원들을 핀으로 찍는다.
  useEffect(() => {
    const maps = window.naver?.maps;
    if (!scriptReady || !mapRef.current || !maps || mapFailed) return;

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];
    if (!nearby) return;

    const map = mapRef.current;
    map.setCenter(new maps.LatLng(nearby.origin.lat, nearby.origin.lng));
    map.setZoom(NEARBY_ZOOM);

    markersRef.current = [
      new maps.Marker({
        position: new maps.LatLng(nearby.origin.lat, nearby.origin.lng),
        map,
        title: "현재 위치",
        zIndex: 100,
        icon: { content: USER_MARKER_HTML, anchor: new maps.Point(9, 9) },
      }),
      ...nearby.result.items.map(
        (academy, index) =>
          new maps.Marker({
            position: new maps.LatLng(academy.latitude, academy.longitude),
            map,
            title: academy.name,
            icon: { content: academyMarkerHtml(index + 1), anchor: new maps.Point(14, 14) },
          }),
      ),
    ];
  }, [scriptReady, mapFailed, nearby]);

  const failed = scriptError || mapFailed;
  const moreHref = nearby
    ? `/academies?region_id=${nearby.result.region.id}&region_name=${encodeURIComponent(
        nearby.result.region.full_name,
      )}`
    : "";

  return (
    <div>
      <div className={styles.titleRow}>
        <h2 className={styles.title}>근처에서 찾기</h2>
        <button
          type="button"
          className={styles.locateBtn}
          onClick={onFindNearby}
          disabled={locating}
        >
          📍 {locating ? "위치 확인 중…" : "내 위치에서 찾기"}
        </button>
      </div>
      {locateError && (
        <p className={styles.locateError} role="alert">
          {locateError}
        </p>
      )}
      <div className={styles.wrap}>
        <Script
          src={NAVER_MAPS_SRC}
          strategy="afterInteractive"
          onReady={() => setScriptReady(true)}
          onError={() => setScriptError(true)}
        />
        <div ref={containerRef} className={styles.map} hidden={failed} />
        {failed && <div className={styles.fallback}>지도 영역</div>}
      </div>

      {nearby && (
        <div className={styles.nearby}>
          <p className={styles.nearbyLabel}>
            <b>{nearby.result.region.full_name}</b>에서 가장 가까운 학원
          </p>
          <ul className={styles.nearbyList}>
            {nearby.result.items.slice(0, NEARBY_CARD_COUNT).map((academy) => (
              <AcademyCard
                key={academy.id}
                academy={academy}
                selected={compareIds.includes(academy.id)}
                compareDisabled={compareIds.length >= maxCompare}
                onToggleCompare={() => toggleCompare(academy.id, academy.name)}
                compact
              />
            ))}
          </ul>
          <Link href={moreHref} className={styles.moreBtn}>
            {nearby.result.region.name} 학원 {nearby.result.region.academy_count.toLocaleString("ko-KR")}곳 더보기
          </Link>
        </div>
      )}
    </div>
  );
}
