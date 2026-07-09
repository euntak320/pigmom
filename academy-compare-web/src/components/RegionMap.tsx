"use client";

// NOTE: 네이버 클라우드 플랫폼 콘솔에서 Web Dynamic Map / Geocoding API 구독이
// 완료될 때까지 실제 지도 로딩은 잠시 꺼두고, 같은 크기의 placeholder만 보여준다.
// 아래 주석을 해제하면 실제 지도가 다시 켜진다.

// import { useEffect, useRef, useState } from "react";
// import Script from "next/script";
// import { geocode } from "@/lib/geocode";
import styles from "./RegionMap.module.css";

// interface NaverLatLng {
//   __brand: "naverLatLng";
// }

// interface NaverMapInstance {
//   setCenter(latlng: NaverLatLng): void;
//   setZoom(zoom: number): void;
// }

// declare global {
//   interface Window {
//     naver?: {
//       maps: {
//         Map: new (
//           el: HTMLElement,
//           options: { center: NaverLatLng; zoom: number },
//         ) => NaverMapInstance;
//         LatLng: new (lat: number, lng: number) => NaverLatLng;
//       };
//     };
//   }
// }

// // 서울시청 — 학원 위치가 아직 선택되지 않았을 때 보여주는 기본 중심 좌표.
// const DEFAULT_CENTER = { lat: 37.5665, lng: 126.978 };
// const DEFAULT_ZOOM = 11;
// const REGION_ZOOM = 14;

// const NAVER_MAPS_SRC = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}`;

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 지도가 다시 켜지면 regionName을 사용한다
export default function RegionMap({ regionName }: { regionName: string }) {
  // const containerRef = useRef<HTMLDivElement>(null);
  // const mapRef = useRef<NaverMapInstance | null>(null);
  // const [scriptReady, setScriptReady] = useState(false);
  // const [scriptError, setScriptError] = useState(false);
  // const [mapFailed, setMapFailed] = useState(false);

  // // 지도 초기화 (스크립트 로드 완료 후 1회)
  // useEffect(() => {
  //   if (!scriptReady || !containerRef.current || !window.naver) return;
  //   const { naver } = window;
  //   mapRef.current = new naver.maps.Map(containerRef.current, {
  //     center: new naver.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
  //     zoom: DEFAULT_ZOOM,
  //   });

  //   // 네이버 지도 SDK는 키 인증에 실패해도 JS 예외를 던지지 않고 컨테이너
  //   // 안에 자체 에러 문구를 그려 넣는다. 짧게 기다렸다가 그 흔적이 보이면
  //   // 우리 쪽 placeholder로 대체한다.
  //   const timer = window.setTimeout(() => {
  //     const text = containerRef.current?.textContent ?? "";
  //     if (text.includes("인증") || text.includes("Open API")) {
  //       setMapFailed(true);
  //     }
  //   }, 1500);
  //   return () => window.clearTimeout(timer);
  // }, [scriptReady]);

  // // 선택된 지역이 바뀔 때마다 지오코딩해서 지도 중심만 이동 (핀은 찍지 않음)
  // useEffect(() => {
  //   if (!scriptReady || !mapRef.current || !window.naver || mapFailed) return;
  //   const { naver } = window;

  //   if (!regionName) {
  //     mapRef.current.setCenter(new naver.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng));
  //     mapRef.current.setZoom(DEFAULT_ZOOM);
  //     return;
  //   }

  //   let cancelled = false;
  //   geocode(regionName).then((point) => {
  //     if (cancelled || !point || !mapRef.current) return;
  //     mapRef.current.setCenter(new naver.maps.LatLng(point.lat, point.lng));
  //     mapRef.current.setZoom(REGION_ZOOM);
  //   });
  //   return () => {
  //     cancelled = true;
  //   };
  // }, [scriptReady, regionName, mapFailed]);

  // const failed = scriptError || mapFailed;

  return (
    <div>
      <h2 className={styles.title}>근처에서 찾기</h2>
      <div className={styles.wrap}>
        {/* <Script
          src={NAVER_MAPS_SRC}
          strategy="afterInteractive"
          onReady={() => setScriptReady(true)}
          onError={() => setScriptError(true)}
        />
        <div ref={containerRef} className={styles.map} hidden={failed} />
        {failed && <div className={styles.fallback}>지도 영역</div>} */}
        <div className={styles.fallback}>지도 영역</div>
      </div>
    </div>
  );
}
