"use client";

import Link from "next/link";
import type { Academy } from "@/lib/types";
import { categoryDisplayName } from "@/lib/categoryLabels";
import { formatTuitionShort } from "@/lib/tuition";
import { useFavorites } from "@/lib/useFavorites";
import { CheckIcon, HeartIcon, ScaleIcon, StarIcon } from "./icons";
import styles from "./AcademyCard.module.css";

export default function AcademyCard({
  academy,
  selected,
  onToggleCompare,
  compareDisabled,
  compact = false,
}: {
  academy: Academy;
  selected: boolean;
  onToggleCompare: () => void;
  compareDisabled?: boolean;
  compact?: boolean;
}) {
  const feeShort = formatTuitionShort(academy.tuition_fee_raw);
  const { ids: favoriteIds, toggle: toggleFavorite } = useFavorites();
  const favorite = favoriteIds.includes(academy.id);

  return (
    <li className={`${styles.card} ${compact ? styles.compact : ""}`}>
      <div className={styles.thumb}>학원 사진</div>
      <div className={styles.body}>
        {academy.field_name && (
          <span className={styles.tag}>{categoryDisplayName(academy.field_name)}</span>
        )}
        <Link href={`/academy?id=${academy.id}`} className={styles.name}>
          {academy.name}
        </Link>
        <div className={styles.meta}>
          {academy.average_rating != null ? (
            <span className={styles.rate}>
              <StarIcon size={13} />
              {academy.average_rating.toFixed(1)}
            </span>
          ) : (
            <span className={styles.noRate}>후기 없음</span>
          )}
          {academy.review_count > 0 && <span>후기 {academy.review_count}</span>}
          {academy.capacity != null && <span>정원 {academy.capacity}명</span>}
        </div>
        {academy.road_address && <p className={styles.address}>{academy.road_address}</p>}
        <div className={styles.bottom}>
          <div className={styles.fee}>
            {feeShort ? (
              <>
                수강료<b>{feeShort}~</b>
              </>
            ) : (
              <span className={styles.feeUnknown}>
                {academy.tuition_disclosed ? "수강료 공개" : "수강료 비공개"}
              </span>
            )}
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.favBtn} ${favorite ? styles.favOn : ""}`}
              aria-label={favorite ? "찜 해제" : "찜하기"}
              aria-pressed={favorite}
              onClick={() => toggleFavorite(academy.id, academy.name)}
            >
              <HeartIcon size={15} filled={favorite} />
            </button>
            <button
              type="button"
              className={`${styles.cmpBtn} ${selected ? styles.on : ""}`}
              onClick={onToggleCompare}
              disabled={!selected && compareDisabled}
            >
              {selected ? <CheckIcon /> : <ScaleIcon />}
              {selected ? "담김" : "비교담기"}
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
