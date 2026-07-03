"use client";

import { useEffect, useState } from "react";
import { deleteComment, fetchComments } from "@/lib/api";
import type { Comment } from "@/lib/types";
import styles from "./CommentList.module.css";

export default function CommentList({
  postId,
  currentUserId,
  refreshKey,
}: {
  postId: number;
  currentUserId: number | null;
  refreshKey: number;
}) {
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchComments(postId)
      .then((items) => {
        if (!cancelled) setComments(items);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [postId, refreshKey]);

  const onDelete = (commentId: number) => {
    deleteComment(commentId).then(() =>
      setComments((prev) => prev?.filter((c) => c.id !== commentId) ?? prev),
    );
  };

  if (error) {
    return (
      <p className={styles.error} role="alert">
        댓글을 불러오지 못했습니다.
      </p>
    );
  }

  if (comments == null) {
    return <p className={styles.hint}>불러오는 중…</p>;
  }

  if (comments.length === 0) {
    return <p className={styles.hint}>아직 댓글이 없습니다.</p>;
  }

  return (
    <ul className={styles.list}>
      {comments.map((c) => (
        <li key={c.id} className={styles.item}>
          <p className={styles.body}>{c.body}</p>
          <div className={styles.meta}>
            <span className={styles.date}>
              {new Date(c.created_at).toLocaleDateString("ko-KR")}
            </span>
            {currentUserId === c.author_id && (
              <button
                type="button"
                className={styles.deleteButton}
                onClick={() => onDelete(c.id)}
              >
                삭제
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
