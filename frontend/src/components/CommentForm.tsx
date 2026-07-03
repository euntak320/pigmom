"use client";

import { useState, type FormEvent } from "react";
import { createComment } from "@/lib/api";
import styles from "./CommentForm.module.css";

export default function CommentForm({
  postId,
  onCreated,
}: {
  postId: number;
  onCreated: () => void;
}) {
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim() || submitting) return;
    setSubmitting(true);
    setError(false);
    createComment(postId, body.trim())
      .then(() => {
        setBody("");
        onCreated();
      })
      .catch(() => setError(true))
      .finally(() => setSubmitting(false));
  };

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <textarea
        className={styles.textarea}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="댓글을 남겨보세요"
        rows={2}
      />
      {error && (
        <p className={styles.error} role="alert">
          댓글을 등록하지 못했습니다.
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={!body.trim() || submitting}>
        {submitting ? "등록 중…" : "댓글 등록"}
      </button>
    </form>
  );
}
