"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchAcademies, fetchAcademyFields } from "@/lib/api";
import { buildCompareHref } from "@/lib/compare";
import {
  categoryDisplayName,
  fieldNamesForDisplayName,
  groupFieldsByDisplayName,
} from "@/lib/categoryLabels";
import { useCompareCart } from "@/lib/useCompareCart";
import type { Academy, SortKey } from "@/lib/types";
import AcademyCard from "./AcademyCard";
import RegionMap from "./RegionMap";
import RegionPicker from "./RegionPicker";
import { ChevronDownIcon, ScaleIcon } from "./icons";
import styles from "./AcademyFind.module.css";

type SortOption = "" | SortKey;

const PAGE_SIZE = 24;

const SORT_LABELS: Record<SortOption, string> = {
  "": "기본",
  capacity: "정원 많은순",
  instructor_count: "강사 수 많은순",
};

// URL의 field_name(들)에서 초기 분야 필터(표시 이름)를 계산한다.
function displayNameFromFieldNames(fieldNames?: string[]): string {
  return fieldNames && fieldNames.length > 0 ? categoryDisplayName(fieldNames[0]) : "";
}

export default function AcademyFind({
  regionId,
  regionName,
  initialFieldNames,
  initialQuery,
}: {
  regionId?: number;
  regionName?: string;
  initialFieldNames?: string[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const [sortBy, setSortBy] = useState<SortOption>("");
  const [fieldFilter, setFieldFilter] = useState(displayNameFromFieldNames(initialFieldNames));
  const [qInput, setQInput] = useState(initialQuery ?? "");
  const [q, setQ] = useState(initialQuery ?? "");
  const [page, setPage] = useState(0);
  const [showRegionPicker, setShowRegionPicker] = useState(false);
  const [previewRegionName, setPreviewRegionName] = useState("");
  const { ids: compareIds, names: compareSelectedNames, toggle: toggleCompare, max: MAX_COMPARE } =
    useCompareCart();
  const [fieldNames, setFieldNames] = useState<string[]>([]);

  // 같은 /academies 라우트 안에서 카테고리 링크로 이동하면 컴포넌트가 재마운트되지
  // 않으므로, URL의 field_name이 바뀔 때 로컬 상태도 함께 맞춰준다.
  const initialFieldKey = initialFieldNames?.join("|") ?? "";
  const [syncedFieldKey, setSyncedFieldKey] = useState(initialFieldKey);
  if (initialFieldKey !== syncedFieldKey) {
    setSyncedFieldKey(initialFieldKey);
    setFieldFilter(displayNameFromFieldNames(initialFieldNames));
    setPage(0);
  }
  const [syncedQuery, setSyncedQuery] = useState(initialQuery);
  if (initialQuery !== syncedQuery) {
    setSyncedQuery(initialQuery);
    setQInput(initialQuery ?? "");
    setQ(initialQuery ?? "");
    setPage(0);
  }

  const [result, setResult] = useState<{
    key: string;
    total?: number;
    academies?: Academy[];
    error?: true;
  } | null>(null);

  const browsing = regionId != null || fieldFilter !== "" || q !== "";
  const queryKey = `${regionId}|${sortBy}|${fieldFilter}|${q}|${page}`;

  useEffect(() => {
    if (!browsing) return;
    let cancelled = false;
    fetchAcademies({
      regionId,
      sortBy: sortBy || undefined,
      fieldName: fieldFilter ? fieldNamesForDisplayName(fieldFilter) : undefined,
      q: q || undefined,
      limit: PAGE_SIZE,
      offset: page * PAGE_SIZE,
    })
      .then(({ total, items }) => {
        if (!cancelled) setResult({ key: queryKey, total, academies: items });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: queryKey, error: true });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [browsing, regionId, sortBy, fieldFilter, q, page]);

  const onSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setQ(qInput.trim());
    setPage(0);
  };

  const onClearSearch = () => {
    setQInput("");
    setQ("");
    setPage(0);
  };

  useEffect(() => {
    if (!browsing) return;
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
  }, [browsing, regionId]);

  const current = result && result.key === queryKey ? result : null;
  const academies = current?.academies ?? null;
  const total = current?.total ?? 0;
  const error = current?.error ?? false;
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);

  const onToggleCompare = (a: Academy) => toggleCompare(a.id, a.name);

  const onRegionSearch = (id: number, name: string) => {
    const params = new URLSearchParams({ region_id: String(id) });
    if (name) params.set("region_name", name);
    if (fieldFilter) {
      for (const rawName of fieldNamesForDisplayName(fieldFilter)) {
        params.append("field_name", rawName);
      }
    }
    router.push(`/academies?${params.toString()}`);
  };

  const fieldGroups = groupFieldsByDisplayName(fieldNames);

  if (!browsing) {
    return (
      <div className={`container ${styles.emptyWrap}`}>
        <h1 className={styles.emptyTitle}>먼저 지역을 선택해 주세요.</h1>
        <RegionPicker onSearch={onRegionSearch} onRegionChange={setPreviewRegionName} />
        <RegionMap regionName={previewRegionName} />
      </div>
    );
  }

  return (
    <div className={`container ${styles.wrap}`}>
      <div className={styles.topSearch}>
        <div className={styles.topSearchInner}>
          <span className={styles.topSearchLabel}>
            {regionName
              ? regionName
              : fieldFilter
                ? `${fieldFilter} · 전국`
                : q
                  ? `"${q}" 검색 · 전국`
                  : "전체"}
          </span>
          <button
            type="button"
            className={styles.topSearchBtn}
            onClick={() => setShowRegionPicker((v) => !v)}
          >
            지역 변경
          </button>
        </div>
        {showRegionPicker && (
          <div className={styles.regionPickerPop}>
            <RegionPicker onSearch={onRegionSearch} compact />
          </div>
        )}
      </div>

      <div className={styles.findWrap}>
        <aside className={styles.filters}>
          <div className={styles.fbox}>
            <h4>정렬</h4>
            {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
              <label key={key} className={`${styles.frow} ${sortBy === key ? styles.on : ""}`}>
                <input
                  type="radio"
                  name="sort"
                  checked={sortBy === key}
                  onChange={() => {
                    setSortBy(key);
                    setPage(0);
                  }}
                />
                {SORT_LABELS[key]}
              </label>
            ))}
          </div>
          <div className={styles.fbox}>
            <h4>분야</h4>
            <label className={`${styles.frow} ${fieldFilter === "" ? styles.on : ""}`}>
              <input
                type="radio"
                name="field"
                checked={fieldFilter === ""}
                onChange={() => {
                  setFieldFilter("");
                  setPage(0);
                }}
              />
              전체
            </label>
            {fieldGroups.map((group) => (
              <label
                key={group.displayName}
                className={`${styles.frow} ${fieldFilter === group.displayName ? styles.on : ""}`}
              >
                <input
                  type="radio"
                  name="field"
                  checked={fieldFilter === group.displayName}
                  onChange={() => {
                    setFieldFilter(group.displayName);
                    setPage(0);
                  }}
                />
                {group.displayName}
              </label>
            ))}
          </div>
        </aside>

        <div className={styles.fmain}>
          <form className={styles.searchBox} onSubmit={onSearchSubmit}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="검색어를 입력해주세요"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
            />
            {q && (
              <button type="button" className={styles.searchClear} onClick={onClearSearch}>
                지우기
              </button>
            )}
            <button type="submit" className={styles.searchBtn}>
              검색
            </button>
          </form>

          <div className={styles.fmainTop}>
            <div className={styles.cnt}>
              {current ? (
                q ? (
                  <>
                    &quot;{q}&quot; 검색 결과 <b>{total.toLocaleString("ko-KR")}</b>개
                  </>
                ) : (
                  <>
                    총 <b>{total.toLocaleString("ko-KR")}</b>개 학원
                  </>
                )
              ) : (
                "불러오는 중…"
              )}
            </div>
            <div className={styles.sortbar}>
              {SORT_LABELS[sortBy]}
              <ChevronDownIcon size={14} />
            </div>
          </div>

          {error && (
            <p className={styles.error} role="alert">
              학원 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
            </p>
          )}
          {!error && academies == null && <p className={styles.hint}>불러오는 중…</p>}
          {!error && academies != null && academies.length === 0 && (
            <p className={styles.hint}>조건에 맞는 학원이 없습니다.</p>
          )}

          <ul className={styles.grid}>
            {(academies ?? []).map((a) => (
              <AcademyCard
                key={a.id}
                academy={a}
                selected={compareIds.includes(a.id)}
                compareDisabled={compareIds.length >= MAX_COMPARE}
                onToggleCompare={() => onToggleCompare(a)}
                compact
              />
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
            <>
              <div className={styles.selbarSpacer} aria-hidden="true" />
              <div className={styles.selbar}>
                <div className={styles.selbarInner}>
                  <div className={styles.selbarLeft}>
                    <ScaleIcon size={16} />
                    {compareSelectedNames.join(" · ")}
                    <span className={styles.selbarCount}>{compareIds.length}곳</span>
                  </div>
                  <Link
                    href={buildCompareHref(compareIds)}
                    className={styles.selbarGo}
                    aria-disabled={compareIds.length < 2}
                    onClick={(e) => {
                      if (compareIds.length < 2) e.preventDefault();
                    }}
                  >
                    {compareIds.length < 2 ? "2곳 이상 선택" : "비교하기"}
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
