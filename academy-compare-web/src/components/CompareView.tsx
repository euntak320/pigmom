"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAcademiesByIds } from "@/lib/api";
import { categoryDisplayName } from "@/lib/categoryLabels";
import { formatTuitionFeeRaw } from "@/lib/tuition";
import type { Academy } from "@/lib/types";
import { StarIcon } from "./icons";
import CompareChart from "./CompareChart";
import styles from "./CompareView.module.css";

function Cell({ children }: { children: React.ReactNode }) {
  return <div className={styles.cmpV}>{children}</div>;
}

export default function CompareView({ ids }: { ids: number[] }) {
  const [academies, setAcademies] = useState<Academy[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (ids.length < 2) return;
    fetchAcademiesByIds(ids)
      .then(setAcademies)
      .catch(() => setError(true));
    // ids는 URL에서 파싱된 배열이라 내용 기준으로만 다시 불러온다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(",")]);

  if (ids.length < 2) {
    return (
      <div className={`container ${styles.emptyWrap}`}>
        <div className={styles.emptyIcon} aria-hidden="true">
          🧐
        </div>
        <p className={styles.emptyText}>비교할 학원을 2곳 이상 선택해 주세요.</p>
        <Link href="/academies" className={styles.emptyButton}>
          학원 찾기로 이동
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`container ${styles.wrap}`}>
        <p className={styles.error} role="alert">
          비교 정보를 불러오지 못했습니다.
        </p>
      </div>
    );
  }

  if (!academies) {
    return (
      <div className={`container ${styles.wrap}`}>
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  return (
    <div className={`container ${styles.wrap}`}>
      <div className={styles.title}>
        <h1>학원 비교</h1>
        <span className={styles.titleSub}>최대 4곳까지 비교할 수 있어요</span>
      </div>

      <section className={styles.chartSection} aria-label="정량 수치 차트">
        <CompareChart academies={academies} />
      </section>

      <section className={styles.tableWrap} aria-label="항목별 비교표">
        <div className={styles.scroll}>
          <div className={styles.table}>
            <div className={styles.head} style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}>
              <div className={styles.thSpacer}>비교 항목</div>
              {academies.map((a) => (
                <div key={a.id} className={styles.th}>
                  <div className={styles.thThumb}>사진</div>
                  <Link href={`/academy?id=${a.id}`} className={styles.thName}>
                    {a.name}
                  </Link>
                </div>
              ))}
            </div>

            <div className={styles.row} style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}>
              <div className={styles.k}>분야</div>
              {academies.map((a) => (
                <Cell key={a.id}>{a.field_name ? categoryDisplayName(a.field_name) : "—"}</Cell>
              ))}
            </div>
            <div className={styles.row} style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}>
              <div className={styles.k}>위치</div>
              {academies.map((a) => (
                <Cell key={a.id}>{a.road_address ?? "—"}</Cell>
              ))}
            </div>
            <div className={styles.row} style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}>
              <div className={styles.k}>후기·평점</div>
              {academies.map((a) => (
                <Cell key={a.id}>
                  {a.average_rating != null ? (
                    <span className={styles.rate}>
                      <StarIcon size={13} />
                      {a.average_rating.toFixed(1)}
                      <small>{a.review_count}개</small>
                    </span>
                  ) : (
                    "후기 없음"
                  )}
                </Cell>
              ))}
            </div>
            <div className={styles.row} style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}>
              <div className={styles.k}>정원</div>
              {academies.map((a) => (
                <Cell key={a.id}>{a.capacity != null ? `${a.capacity}명` : "—"}</Cell>
              ))}
            </div>
            <div className={styles.row} style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}>
              <div className={styles.k}>강사 수</div>
              {academies.map((a) => (
                <Cell key={a.id}>{a.instructor_count != null ? `${a.instructor_count}명` : "—"}</Cell>
              ))}
            </div>
            <div className={styles.row} style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}>
              <div className={styles.k}>교습 과정</div>
              {academies.map((a) => (
                <Cell key={a.id}>{a.course_name ?? "—"}</Cell>
              ))}
            </div>
            <div
              className={styles.row}
              style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}
            >
              <div className={styles.k}>기숙형 여부</div>
              {academies.map((a) => (
                <Cell key={a.id}>
                  {a.is_dormitory == null ? "—" : a.is_dormitory ? "기숙형" : "일반"}
                </Cell>
              ))}
            </div>
            <div
              className={`${styles.row} ${styles.rowLast}`}
              style={{ gridTemplateColumns: `160px repeat(${academies.length}, 1fr)` }}
            >
              <div className={styles.k}>수강료 공시</div>
              {academies.map((a) => (
                <Cell key={a.id}>
                  <span className={styles.tuitionCell}>
                    {a.tuition_disclosed && a.tuition_fee_raw
                      ? formatTuitionFeeRaw(a.tuition_fee_raw)
                      : "비공개"}
                  </span>
                </Cell>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Link href="/academies" className={styles.addMore}>
        다른 학원 더 담아 비교하기
      </Link>
    </div>
  );
}
