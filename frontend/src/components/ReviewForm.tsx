"use client";

import { useState, type FormEvent } from "react";
import { createReview } from "@/lib/api";
import styles from "./ReviewForm.module.css";

const RATING_OPTIONS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

export default function ReviewForm({
  academyId,
  onCreated,
}: {
  academyId: number;
  onCreated: () => void;
}) {
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  const canSubmit = authorName.trim().length > 0 && body.trim().length > 0 && !submitting;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(false);
    createReview(academyId, { authorName: authorName.trim(), rating, body: body.trim() })
      .then(() => {
        setAuthorName("");
        setBody("");
        setRating(5);
        onCreated();
      })
      .catch(() => setError(true))
      .finally(() => setSubmitting(false));
  };

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>닉네임</span>
          <input
            className={styles.input}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            maxLength={50}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>평점</span>
          <select
            className={styles.select}
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
          >
            {RATING_OPTIONS.map((r) => (
              <option key={r} value={r}>
                ⭐ {r}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={styles.field}>
        <span className={styles.label}>리뷰 내용</span>
        <textarea
          className={styles.textarea}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
        />
      </label>
      {error && (
        <p className={styles.error} role="alert">
          리뷰를 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={!canSubmit}>
        {submitting ? "등록 중…" : "리뷰 남기기"}
      </button>
    </form>
  );
}
