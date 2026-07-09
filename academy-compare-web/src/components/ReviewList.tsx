"use client";

import { useEffect, useState } from "react";
import { fetchReviews } from "@/lib/api";
import type { Review } from "@/lib/types";
import { StarIcon } from "./icons";
import styles from "./ReviewList.module.css";

export default function ReviewList({
  academyId,
  refreshKey,
}: {
  academyId: number;
  refreshKey: number;
}) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchReviews(academyId)
      .then((items) => {
        if (!cancelled) setReviews(items);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [academyId, refreshKey]);

  if (error) {
    return (
      <p className={styles.error} role="alert">
        리뷰를 불러오지 못했습니다.
      </p>
    );
  }

  if (reviews == null) {
    return <p className={styles.hint}>불러오는 중…</p>;
  }

  if (reviews.length === 0) {
    return <p className={styles.hint}>아직 리뷰가 없습니다. 첫 리뷰를 남겨보세요.</p>;
  }

  return (
    <ul className={styles.list}>
      {reviews.map((r) => (
        <li key={r.id} className={styles.item}>
          <div className={styles.itemHead}>
            <span className={styles.author}>{r.author_name}</span>
            <span className={styles.rating}>
              <StarIcon size={13} />
              {r.rating.toFixed(1)}
            </span>
          </div>
          <p className={styles.body}>{r.body}</p>
          <span className={styles.date}>
            {new Date(r.created_at).toLocaleDateString("ko-KR")}
          </span>
        </li>
      ))}
    </ul>
  );
}
