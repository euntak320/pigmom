"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAcademy } from "@/lib/api";
import { categoryDisplayName } from "@/lib/categoryLabels";
import { formatTuitionFeeRaw, formatTuitionShort } from "@/lib/tuition";
import { buildCompareHref } from "@/lib/compare";
import { useCompareCart } from "@/lib/useCompareCart";
import { useFavorites } from "@/lib/useFavorites";
import type { Academy } from "@/lib/types";
import { ChevronLeftIcon, HeartIcon, LocationIcon, ScaleIcon, StarIcon } from "./icons";
import ReviewForm from "./ReviewForm";
import ReviewList from "./ReviewList";
import styles from "./AcademyDetail.module.css";

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className={styles.row}>
      <span className={styles.k}>{label}</span>
      <span className={styles.v}>{value ?? "—"}</span>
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
  const { ids: compareIds, toggle: toggleCompare } = useCompareCart();
  const { ids: favoriteIds, toggle: toggleFavorite } = useFavorites();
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
      <div className={`container ${styles.wrap}`}>
        <p className={styles.error} role="alert">
          학원 정보를 찾을 수 없습니다.
        </p>
      </div>
    );
  }

  if (!academy) {
    return (
      <div className={`container ${styles.wrap}`}>
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  const selected = compareIds.includes(academy.id);
  const onToggleCompare = () => toggleCompare(academy.id, academy.name);
  const favorite = favoriteIds.includes(academy.id);
  const onToggleFavorite = () => toggleFavorite(academy.id, academy.name);

  return (
    <div>
      <div className={styles.hero}>
        <div className={styles.heroPh}>학원 대표 이미지</div>
        <Link href="/academies" className={styles.crumb}>
          <ChevronLeftIcon size={15} />
          학원 찾기로 돌아가기
        </Link>
      </div>

      <div className={`container ${styles.body}`}>
        <div className={styles.main}>
          <div className={styles.tags}>
            {academy.field_name && (
              <span className={styles.tag}>{categoryDisplayName(academy.field_name)}</span>
            )}
            {academy.course_name && (
              <span className={`${styles.tag} ${styles.tagO}`}>{academy.course_name}</span>
            )}
          </div>
          <h1 className={styles.name}>{academy.name}</h1>
          <div className={styles.addr}>
            <LocationIcon size={16} />
            {academy.road_address ?? "주소 정보 없음"}
            {academy.average_rating != null && (
              <span className={styles.inlineRate}>
                <StarIcon size={14} />
                {academy.average_rating.toFixed(1)}
                <span className={styles.reviewCount}>후기 {academy.review_count}개</span>
              </span>
            )}
          </div>

          <div className={styles.infoGrid}>
            <Row
              label="수강료 공시"
              value={academy.tuition_disclosed ? "공개" : "비공개"}
            />
            <Row label="등록 상태" value={academy.registration_status} />
            <Row
              label="정원"
              value={academy.capacity != null ? `${academy.capacity}명` : null}
            />
            <Row
              label="강사 수"
              value={academy.instructor_count != null ? `${academy.instructor_count}명` : null}
            />
            <Row label="교습 계열" value={academy.series_name} />
            <Row label="교습 과정" value={academy.course_name} />
            <Row
              label="기숙형 여부"
              value={
                academy.is_dormitory == null ? null : academy.is_dormitory ? "기숙형" : "일반"
              }
            />
            <Row label="학원지정번호" value={academy.aca_asnum} />
          </div>

          {academy.tuition_disclosed && academy.tuition_fee_raw && (
            <>
              <div className={styles.dsub}>수강료 공시 내역</div>
              <p className={styles.tuition}>{formatTuitionFeeRaw(academy.tuition_fee_raw)}</p>
            </>
          )}

          <div className={styles.dsub}>수강생 후기</div>
          <ReviewList academyId={academy.id} refreshKey={reviewsVersion} />
          <ReviewForm
            academyId={academy.id}
            onCreated={() => setReviewsVersion((v) => v + 1)}
          />
        </div>

        <div className={styles.side}>
          <div className={styles.sideCard}>
            {formatTuitionShort(academy.tuition_fee_raw) ? (
              <div className={styles.feeBig}>
                {formatTuitionShort(academy.tuition_fee_raw)}
                <span>~ / 월 (공시 기준)</span>
              </div>
            ) : (
              <div className={styles.feeUnknown}>
                {academy.tuition_disclosed ? "수강료 상세 비공개" : "수강료 미공시"}
              </div>
            )}
            <div className={styles.sideMini}>
              <span>정원</span>
              <b>{academy.capacity != null ? `${academy.capacity}명` : "—"}</b>
            </div>
            <div className={styles.sideMini}>
              <span>강사 수</span>
              <b>{academy.instructor_count != null ? `${academy.instructor_count}명` : "—"}</b>
            </div>
            <div className={`${styles.sideMini} ${styles.sideMiniLast}`}>
              <span>기숙형 여부</span>
              <b>{academy.is_dormitory == null ? "—" : academy.is_dormitory ? "기숙형" : "일반"}</b>
            </div>
            <div className={styles.sideActions}>
              <button
                type="button"
                className={`${styles.primaryB} ${selected ? styles.primaryBOn : ""}`}
                onClick={onToggleCompare}
              >
                <ScaleIcon size={15} />
                {selected ? "비교함에 담김" : "비교함에 담기"}
              </button>
              <button
                type="button"
                className={`${styles.favB} ${favorite ? styles.favBOn : ""}`}
                aria-pressed={favorite}
                onClick={onToggleFavorite}
              >
                <HeartIcon size={15} filled={favorite} />
                {favorite ? "찜한 학원" : "찜하기"}
              </button>
              {selected && (
                <Link href={buildCompareHref(compareIds)} className={styles.ghostB}>
                  바로 비교하러 가기
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
