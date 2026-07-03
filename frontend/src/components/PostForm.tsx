"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createPost } from "@/lib/api";
import styles from "./PostForm.module.css";

export default function PostForm({ groupId }: { groupId: number }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [academyId, setAcademyId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  const canSubmit = title.trim().length > 0 && body.trim().length > 0 && !submitting;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(false);
    createPost({
      groupId,
      title: title.trim(),
      body: body.trim(),
      academyId: academyId ? Number(academyId) : undefined,
    })
      .then((post) => router.push(`/posts/${post.id}`))
      .catch(() => {
        setError(true);
        setSubmitting(false);
      });
  };

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label className={styles.field}>
        <span className={styles.label}>제목</span>
        <input
          className={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
        />
      </label>
      <label className={styles.field}>
        <span className={styles.label}>내용</span>
        <textarea
          className={styles.textarea}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
        />
      </label>
      <label className={styles.field}>
        <span className={styles.label}>관련 학원 ID (선택)</span>
        <input
          className={styles.input}
          value={academyId}
          onChange={(e) => setAcademyId(e.target.value.replace(/\D/g, ""))}
          placeholder="학원 상세 페이지 주소의 숫자"
        />
      </label>
      {error && (
        <p className={styles.error} role="alert">
          글을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={!canSubmit}>
        {submitting ? "등록 중…" : "등록하기"}
      </button>
    </form>
  );
}
