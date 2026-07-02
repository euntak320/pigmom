"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchRegions } from "@/lib/api";
import type { Region } from "@/lib/types";
import styles from "./RegionSelector.module.css";

export default function RegionSelector() {
  const router = useRouter();
  const [sidos, setSidos] = useState<Region[]>([]);
  const [sigungus, setSigungus] = useState<Region[]>([]);
  const [dongs, setDongs] = useState<Region[]>([]);
  const [sidoId, setSidoId] = useState<number | null>(null);
  const [sigunguId, setSigunguId] = useState<number | null>(null);
  const [dongId, setDongId] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchRegions()
      .then(setSidos)
      .catch(() => setError(true));
  }, []);

  const onSidoChange = (id: number) => {
    setSidoId(id);
    setSigunguId(null);
    setDongId(null);
    setSigungus([]);
    setDongs([]);
    fetchRegions(id)
      .then(setSigungus)
      .catch(() => setError(true));
  };

  const onSigunguChange = (id: number) => {
    setSigunguId(id);
    setDongId(null);
    setDongs([]);
    fetchRegions(id)
      .then(setDongs)
      .catch(() => setError(true));
  };

  // 동 단위 공시가 없는 지역은 시/군/구 단위로 검색한다
  const regionId = dongId ?? sigunguId;

  const onSearch = () => {
    if (regionId == null) return;
    const region =
      dongs.find((d) => d.id === regionId) ??
      sigungus.find((g) => g.id === regionId);
    const params = new URLSearchParams({ region_id: String(regionId) });
    if (region) params.set("region_name", region.name);
    router.push(`/academies?${params.toString()}`);
  };

  if (error) {
    return (
      <p className={styles.error} role="alert">
        지역 정보를 불러오지 못했습니다. API 서버가 실행 중인지 확인해 주세요.
      </p>
    );
  }

  return (
    <div className={styles.selector}>
      <label className={styles.field}>
        <span className={styles.label}>시/도</span>
        <select
          className={styles.select}
          value={sidoId ?? ""}
          onChange={(e) => onSidoChange(Number(e.target.value))}
        >
          <option value="" disabled>
            선택
          </option>
          {sidos.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span className={styles.label}>시/군/구</span>
        <select
          className={styles.select}
          value={sigunguId ?? ""}
          onChange={(e) => onSigunguChange(Number(e.target.value))}
          disabled={sidoId == null}
        >
          <option value="" disabled>
            선택
          </option>
          {sigungus.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span className={styles.label}>동 (선택)</span>
        <select
          className={styles.select}
          value={dongId ?? ""}
          onChange={(e) =>
            setDongId(e.target.value ? Number(e.target.value) : null)
          }
          disabled={sigunguId == null || dongs.length === 0}
        >
          <option value="">
            {sigunguId != null && dongs.length === 0 ? "동 단위 정보 없음" : "전체"}
          </option>
          {dongs.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className={styles.button}
        onClick={onSearch}
        disabled={regionId == null}
      >
        학원 찾기
      </button>
    </div>
  );
}
