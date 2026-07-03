"use client";

import { useEffect, useState } from "react";
import { fetchAcademy } from "@/lib/api";
import { formatTuitionFeeRaw } from "@/lib/tuition";
import type { Academy } from "@/lib/types";
import ReviewForm from "./ReviewForm";
import ReviewList from "./ReviewList";
import styles from "./AcademyDetail.module.css";

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd>{value ?? "—"}</dd>
    </div>
  );
}

export default function AcademyDetail({ id }: { id: number }) {
  const [result, setResult] = useState<{
    id: number;
    academy?: Academy;
    error?: true;
  } | null>(null);
  const [reviewsVersion, setReviewsVersion] = useState(0);
  const validId = Number.isInteger(id);

  useEffect(() => {
    if (!validId) return;
    let cancelled = false;
    fetchAcademy(id)
      .then((academy) => {
        if (!cancelled) setResult({ id, academy });
      })
      .catch(() => {
        if (!cancelled) setResult({ id, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [id, validId, reviewsVersion]);

  const current = result && result.id === id ? result : null;
  const academy = current?.academy ?? null;
  const error = !validId || (current?.error ?? false);

  if (error) {
    return (
      <div className="container">
        <p className={styles.error} role="alert">
          학원 정보를 찾을 수 없습니다.
        </p>
      </div>
    );
  }

  if (!academy) {
    return (
      <div className="container">
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  return (
    <div className="container">
      <article className={styles.detail}>
        <header className={styles.head}>
          <h1 className={styles.name}>{academy.name}</h1>
          {academy.field_name && (
            <span className={styles.badge}>{academy.field_name}</span>
          )}
          <span className={styles.ratingBadge}>
            {academy.average_rating != null
              ? `⭐ ${academy.average_rating.toFixed(1)} (${academy.review_count})`
              : "아직 평점 없음"}
          </span>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>기본 정보</h2>
          <dl className={styles.grid}>
            <Row label="등록 상태" value={academy.registration_status} />
            <Row label="학원지정번호" value={academy.aca_asnum} />
            <Row label="도로명 주소" value={academy.road_address} />
            <Row
              label="기숙형 여부"
              value={
                academy.is_dormitory == null
                  ? null
                  : academy.is_dormitory
                    ? "기숙형"
                    : "일반"
              }
            />
          </dl>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>교습 정보</h2>
          <dl className={styles.grid}>
            <Row
              label="정원"
              value={academy.capacity != null ? `${academy.capacity}명` : null}
            />
            <Row
              label="강사 수"
              value={
                academy.instructor_count != null
                  ? `${academy.instructor_count}명`
                  : null
              }
            />
            <Row label="교습 계열" value={academy.series_name} />
            <Row label="교습 과정" value={academy.course_name} />
          </dl>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>수강료 공시</h2>
          {academy.tuition_disclosed && academy.tuition_fee_raw ? (
            <p className={styles.tuition}>
              {formatTuitionFeeRaw(academy.tuition_fee_raw)}
            </p>
          ) : (
            <p className={styles.hint}>수강료가 공시되지 않은 학원입니다.</p>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>리뷰</h2>
          <ReviewList academyId={academy.id} refreshKey={reviewsVersion} />
          <ReviewForm
            academyId={academy.id}
            onCreated={() => setReviewsVersion((v) => v + 1)}
          />
        </section>
      </article>
    </div>
  );
}
