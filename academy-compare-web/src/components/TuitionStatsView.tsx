"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchTuitionStats } from "@/lib/api";
import { categoryDisplayName } from "@/lib/categoryLabels";
import type { TuitionStats } from "@/lib/types";
import RegionPicker from "@/components/RegionPicker";
import styles from "./TuitionStatsView.module.css";

// 383972 → "38.4만원", 270000 → "27만원", 9500 → "9,500원"
function formatWon(amount: number): string {
  if (amount < 10000) return `${amount.toLocaleString("ko-KR")}원`;
  const man = amount / 10000;
  const rounded = Math.round(man * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}만원`;
}

export default function TuitionStatsView({
  initialRegionId,
  initialRegionName,
}: {
  initialRegionId?: number;
  initialRegionName?: string;
}) {
  const router = useRouter();
  const [national, setNational] = useState<TuitionStats | null>(null);
  const [regionStats, setRegionStats] = useState<TuitionStats | null>(null);
  const [regionName, setRegionName] = useState<string | null>(
    initialRegionId != null ? (initialRegionName ?? null) : null,
  );
  const [loading, setLoading] = useState(initialRegionId != null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchTuitionStats()
      .then(setNational)
      .catch(() => setError(true));
  }, []);

  // 지역 선택은 URL(region_id)로만 반영하고, 데이터 로드는 이 effect가 담당한다.
  useEffect(() => {
    if (initialRegionId == null) return;
    setLoading(true);
    setRegionStats(null);
    fetchTuitionStats(initialRegionId)
      .then(setRegionStats)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [initialRegionId]);

  const onSearch = (regionId: number, name: string) => {
    setRegionName(name);
    router.replace(
      `/stats?region_id=${regionId}&region_name=${encodeURIComponent(name)}`,
      { scroll: false },
    );
  };

  const stats = regionStats ?? national;
  const scopeLabel = regionStats ? (regionName ?? "선택 지역") : "전국";
  const maxFieldMedian = stats
    ? Math.max(...stats.fields.map((f) => f.median), 1)
    : 1;
  const nationalMedian = national?.overall?.median ?? null;
  const diffPercent =
    regionStats?.overall && nationalMedian
      ? Math.round(((regionStats.overall.median - nationalMedian) / nationalMedian) * 100)
      : null;

  return (
    <div className={`container ${styles.wrap}`}>
      <section>
        <h1 className={styles.title}>우리 동네 수강료 시세</h1>
        <p className={styles.sub}>
          학원정보공시(NEIS)에 공시된 과정별 수강료를 기반으로, 학원마다 대표
          수강료(공시 과정 금액의 중앙값)를 뽑아 분야별 시세를 집계했습니다.
        </p>
        <div className={styles.pickerBox}>
          <RegionPicker compact onSearch={onSearch} buttonLabel="시세 보기" />
        </div>
      </section>

      {error && (
        <p className={styles.error} role="alert">
          시세 정보를 불러오지 못했습니다. API 서버가 실행 중인지 확인해 주세요.
        </p>
      )}

      {loading && <p className={styles.loading}>시세를 집계하는 중…</p>}

      {!loading && stats && (
        <>
          <div className={styles.scopeRow}>
            <h2 className={styles.scope}>{scopeLabel} 시세</h2>
            {diffPercent != null && (
              <span
                className={`${styles.diff} ${diffPercent > 0 ? styles.diffUp : styles.diffDown}`}
              >
                전국 중앙값 대비 {diffPercent > 0 ? `+${diffPercent}` : diffPercent}%
              </span>
            )}
          </div>

          {stats.overall ? (
            <div className={styles.tiles}>
              <div className={styles.tile}>
                <span className={styles.tileLabel}>등록 학원</span>
                <strong className={styles.tileValue}>
                  {stats.academy_count.toLocaleString("ko-KR")}곳
                </strong>
                <span className={styles.tileNote}>
                  수강료 확인 가능 {stats.overall.count.toLocaleString("ko-KR")}곳
                </span>
              </div>
              <div className={styles.tile}>
                <span className={styles.tileLabel}>수강료 중앙값</span>
                <strong className={`${styles.tileValue} ${styles.tileBrand}`}>
                  월 {formatWon(stats.overall.median)}
                </strong>
                <span className={styles.tileNote}>절반의 학원이 이 금액 이하</span>
              </div>
              <div className={styles.tile}>
                <span className={styles.tileLabel}>수강료 평균</span>
                <strong className={styles.tileValue}>
                  월 {formatWon(stats.overall.average)}
                </strong>
                <span className={styles.tileNote}>
                  {formatWon(stats.overall.min)} ~ {formatWon(stats.overall.max)}
                </span>
              </div>
            </div>
          ) : (
            <p className={styles.empty}>
              이 지역은 수강료가 공시된 학원이 없어 시세를 집계할 수 없습니다.
            </p>
          )}

          {stats.fields.length > 0 && (
            <section className={styles.fieldSection}>
              <h3 className={styles.fieldTitle}>분야별 수강료 중앙값</h3>
              <ul className={styles.fieldList}>
                {stats.fields.map((f) => (
                  <li key={f.field_name} className={styles.fieldRow}>
                    <div className={styles.fieldHead}>
                      <span className={styles.fieldName}>{categoryDisplayName(f.field_name)}</span>
                      <span className={styles.fieldCount}>
                        {f.count.toLocaleString("ko-KR")}곳
                      </span>
                      <span className={styles.fieldMedian}>월 {formatWon(f.median)}</span>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{ width: `${Math.max((f.median / maxFieldMedian) * 100, 3)}%` }}
                      />
                    </div>
                    <span className={styles.fieldRange}>
                      {formatWon(f.min)} ~ {formatWon(f.max)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className={styles.note}>
            수강료는 학원이 학원정보공시(NEIS)에 공시한 과정별 금액을 그대로 집계한
            참고용 수치입니다. 과정 구성·수업 시간에 따라 실제 금액은 다를 수
            있으며, 다니GO는 순위나 추천을 제공하지 않습니다.
          </p>
        </>
      )}
    </div>
  );
}
