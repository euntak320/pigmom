"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchRegions, joinGroup } from "@/lib/api";
import type { Region } from "@/lib/types";
import styles from "./JoinGroupPanel.module.css";

export default function JoinGroupPanel() {
  const router = useRouter();
  const [sidos, setSidos] = useState<Region[]>([]);
  const [sigungus, setSigungus] = useState<Region[]>([]);
  const [dongs, setDongs] = useState<Region[]>([]);
  const [sidoId, setSidoId] = useState<number | null>(null);
  const [sigunguId, setSigunguId] = useState<number | null>(null);
  const [dongId, setDongId] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [joining, setJoining] = useState(false);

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

  const onJoin = () => {
    if (dongId == null) return;
    setJoining(true);
    joinGroup(dongId)
      .then((group) => router.push(`/groups/${group.region_id}`))
      .catch(() => setError(true))
      .finally(() => setJoining(false));
  };

  if (error) {
    return (
      <p className={styles.error} role="alert">
        동네 모임 정보를 불러오지 못했습니다. API 서버가 실행 중인지 확인해 주세요.
      </p>
    );
  }

  return (
    <div className={styles.panel}>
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
        <span className={styles.label}>동</span>
        <select
          className={styles.select}
          value={dongId ?? ""}
          onChange={(e) => setDongId(e.target.value ? Number(e.target.value) : null)}
          disabled={sigunguId == null || dongs.length === 0}
        >
          <option value="" disabled>
            {sigunguId != null && dongs.length === 0 ? "동 단위 정보 없음" : "선택"}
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
        onClick={onJoin}
        disabled={dongId == null || joining}
      >
        {joining ? "가입 중..." : "동네 모임 가입하기"}
      </button>
    </div>
  );
}
