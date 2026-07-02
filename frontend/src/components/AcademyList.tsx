"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchAcademies, fetchAcademyFields } from "@/lib/api";
import { buildCompareHref, MAX_COMPARE, toggleCompareId } from "@/lib/compare";
import type { Academy, SortKey } from "@/lib/types";
import RegionSelector from "./RegionSelector";
import styles from "./AcademyList.module.css";

type SortOption = "" | SortKey;

const PAGE_SIZE = 24;

export default function AcademyList({
  regionId,
  regionName,
}: {
  regionId?: number;
  regionName?: string;
}) {
  const [sortBy, setSortBy] = useState<SortOption>("");
  const [fieldFilter, setFieldFilter] = useState("");
  const [page, setPage] = useState(0);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [compareNames, setCompareNames] = useState<Record<number, string>>({});
  const [fieldNames, setFieldNames] = useState<string[]>([]);
  const [result, setResult] = useState<{
    key: string;
    total?: number;
    academies?: Academy[];
    error?: true;
  } | null>(null);

  const queryKey = `${regionId}|${sortBy}|${fieldFilter}|${page}`;

  useEffect(() => {
    if (regionId == null) return;
    let cancelled = false;
    fetchAcademies({
      regionId,
      sortBy: sortBy || undefined,
      fieldName: fieldFilter || undefined,
      limit: PAGE_SIZE,
      offset: page * PAGE_SIZE,
    })
      .then(({ total, items }) => {
        if (!cancelled)
          setResult({ key: queryKey, total, academies: items });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: queryKey, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [regionId, sortBy, fieldFilter, page, queryKey]);

  useEffect(() => {
    if (regionId == null) return;
    let cancelled = false;
    fetchAcademyFields(regionId)
      .then((names) => {
        if (!cancelled) setFieldNames(names);
      })
      .catch(() => {
        /* 필터 목록은 실패해도 목록 자체는 동작 */
      });
    return () => {
      cancelled = true;
    };
  }, [regionId]);

  // 현재 파라미터로 불러온 결과만 사용 (이전 조건의 결과는 로딩으로 취급)
  const current = result && result.key === queryKey ? result : null;
  const academies = current?.academies ?? null;
  const total = current?.total ?? 0;
  const error = current?.error ?? false;
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);

  const selectedNames = useMemo(
    () => compareIds.map((id) => compareNames[id]).filter(Boolean),
    [compareIds, compareNames],
  );

  const onToggleCompare = (a: Academy) => {
    setCompareIds((ids) => toggleCompareId(ids, a.id));
    setCompareNames((names) => ({ ...names, [a.id]: a.name }));
  };

  if (regionId == null) {
    return (
      <div className="container">
        <section className={styles.emptyRegion}>
          <h1 className={styles.pageTitle}>학원 찾기</h1>
          <p className={styles.hint}>먼저 지역을 선택해 주세요.</p>
          <RegionSelector />
        </section>
      </div>
    );
  }

  return (
    <div className="container">
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>
          {regionName ? `${regionName} 학원` : "학원 목록"}
          {current && <span className={styles.total}> {total}곳</span>}
        </h1>
        <Link href="/" className={styles.changeRegion}>
          지역 변경
        </Link>
      </div>

      <div className={styles.toolbar}>
        <label className={styles.control}>
          <span>정렬</span>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setPage(0);
            }}
          >
            <option value="">기본</option>
            <option value="capacity">정원 많은순</option>
            <option value="instructor_count">강사 수 많은순</option>
          </select>
        </label>
        <label className={styles.control}>
          <span>분야</span>
          <select
            value={fieldFilter}
            onChange={(e) => {
              setFieldFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="">전체</option>
            {fieldNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          학원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}
      {!error && academies == null && (
        <p className={styles.hint}>불러오는 중…</p>
      )}
      {!error && academies != null && academies.length === 0 && (
        <p className={styles.hint}>조건에 맞는 학원이 없습니다.</p>
      )}

      <ul className={styles.list}>
        {(academies ?? []).map((a) => (
          <li key={a.id} className={styles.card}>
            <div className={styles.cardHead}>
              <Link href={`/academies/${a.id}`} className={styles.cardName}>
                {a.name}
              </Link>
              <label className={styles.compareCheck}>
                <input
                  type="checkbox"
                  checked={compareIds.includes(a.id)}
                  disabled={
                    !compareIds.includes(a.id) &&
                    compareIds.length >= MAX_COMPARE
                  }
                  onChange={() => onToggleCompare(a)}
                />
                비교
              </label>
            </div>
            {a.field_name && (
              <span className={styles.badge}>{a.field_name}</span>
            )}
            <dl className={styles.stats}>
              <div>
                <dt>정원</dt>
                <dd>{a.capacity != null ? `${a.capacity}명` : "—"}</dd>
              </div>
              <div>
                <dt>강사 수</dt>
                <dd>
                  {a.instructor_count != null
                    ? `${a.instructor_count}명`
                    : "—"}
                </dd>
              </div>
              <div>
                <dt>수강료 공시</dt>
                <dd>{a.tuition_disclosed ? "공개" : "비공개"}</dd>
              </div>
            </dl>
            {a.road_address && (
              <p className={styles.address}>{a.road_address}</p>
            )}
          </li>
        ))}
      </ul>

      {total > PAGE_SIZE && (
        <nav className={styles.pagination} aria-label="페이지 이동">
          <button
            type="button"
            className={styles.pageButton}
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            이전
          </button>
          <span className={styles.pageInfo}>
            {page + 1} / {lastPage + 1}
          </span>
          <button
            type="button"
            className={styles.pageButton}
            disabled={page >= lastPage}
            onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
          >
            다음
          </button>
        </nav>
      )}

      {compareIds.length > 0 && (
        <div className={styles.compareBar}>
          <div className={`container ${styles.compareBarInner}`}>
            <span className={styles.compareNames}>
              {selectedNames.join(" · ")}
            </span>
            <Link
              href={buildCompareHref(compareIds)}
              className={styles.compareButton}
              aria-disabled={compareIds.length < 2}
              onClick={(e) => {
                if (compareIds.length < 2) e.preventDefault();
              }}
            >
              {compareIds.length < 2
                ? "2곳 이상 선택"
                : `${compareIds.length}곳 비교하기`}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
