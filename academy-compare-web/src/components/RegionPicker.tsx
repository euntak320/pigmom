"use client";

import { useEffect, useState } from "react";
import { fetchRegions } from "@/lib/api";
import type { Region } from "@/lib/types";
import styles from "./RegionPicker.module.css";

export default function RegionPicker({
  onSearch,
  onRegionChange,
  compact = false,
  buttonLabel = "학원 찾기",
  autoSubmit = false,
  defaultSidoId,
  defaultSigunguId,
}: {
  onSearch: (regionId: number, regionName: string) => void;
  onRegionChange?: (regionName: string) => void;
  compact?: boolean;
  buttonLabel?: string;
  autoSubmit?: boolean;
  defaultSidoId?: number;
  defaultSigunguId?: number;
}) {
  const [sidos, setSidos] = useState<Region[]>([]);
  const [sigungus, setSigungus] = useState<Region[]>([]);
  const [sidoId, setSidoId] = useState<number | null>(defaultSidoId ?? null);
  const [sigunguId, setSigunguId] = useState<number | null>(defaultSigunguId ?? null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchRegions()
      .then((data) => {
        setSidos(data);
        if (defaultSidoId == null) return;
        const sido = data.find((s) => s.id === defaultSidoId);
        onRegionChange?.(sido?.name ?? "");
        return fetchRegions(defaultSidoId).then((subs) => {
          setSigungus(subs);
          if (defaultSigunguId == null) return;
          const sigungu = subs.find((g) => g.id === defaultSigunguId);
          const name = [sido?.name, sigungu?.name].filter(Boolean).join(" ");
          onRegionChange?.(name);
        });
      })
      .catch(() => setError(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSidoChange = (id: number) => {
    setSidoId(id);
    setSigunguId(null);
    setSigungus([]);
    const sido = sidos.find((s) => s.id === id);
    onRegionChange?.(sido?.name ?? "");
    fetchRegions(id)
      .then(setSigungus)
      .catch(() => setError(true));
  };

  const onSigunguChange = (id: number) => {
    setSigunguId(id);
    const sido = sidos.find((s) => s.id === sidoId);
    const sigungu = sigungus.find((g) => g.id === id);
    const name = [sido?.name, sigungu?.name].filter(Boolean).join(" ");
    onRegionChange?.(name);
    if (autoSubmit) {
      onSearch(id, sigungu?.name ?? "");
    }
  };

  const onSubmit = () => {
    if (sigunguId == null) return;
    const region = sigungus.find((g) => g.id === sigunguId);
    onSearch(sigunguId, region?.name ?? "");
  };

  if (error) {
    return (
      <p className={styles.error} role="alert">
        지역 정보를 불러오지 못했습니다. API 서버가 실행 중인지 확인해 주세요.
      </p>
    );
  }

  return (
    <div className={`${styles.picker} ${compact ? styles.compact : ""}`}>
      <label className={styles.field}>
        <select
          className={styles.select}
          aria-label="시/도"
          value={sidoId ?? ""}
          onChange={(e) => onSidoChange(Number(e.target.value))}
        >
          <option value="" disabled>
            시/도
          </option>
          {sidos.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <select
          className={styles.select}
          aria-label="시/군/구"
          value={sigunguId ?? ""}
          onChange={(e) => onSigunguChange(Number(e.target.value))}
          disabled={sidoId == null}
        >
          <option value="" disabled>
            시/군/구
          </option>
          {sigungus.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      {!autoSubmit && (
        <button
          type="button"
          className={styles.button}
          onClick={onSubmit}
          disabled={sigunguId == null}
        >
          {buttonLabel}
        </button>
      )}
    </div>
  );
}
