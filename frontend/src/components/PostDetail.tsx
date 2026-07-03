"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deletePost, fetchMe, fetchPost } from "@/lib/api";
import type { Post, User } from "@/lib/types";
import CommentForm from "./CommentForm";
import CommentList from "./CommentList";
import styles from "./PostDetail.module.css";

export default function PostDetail({ id }: { id: number }) {
  const router = useRouter();
  const [result, setResult] = useState<{ id: number; post?: Post; error?: true } | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [commentsVersion, setCommentsVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchPost(id)
      .then((post) => {
        if (!cancelled) setResult({ id, post });
      })
      .catch(() => {
        if (!cancelled) setResult({ id, error: true });
      });
    fetchMe()
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        /* 로그인하지 않은 사용자는 조회만 가능 */
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const current = result && result.id === id ? result : null;
  const post = current?.post ?? null;
  const error = current?.error ?? false;

  const onDelete = () => {
    if (!post) return;
    if (!window.confirm("정말 삭제할까요?")) return;
    deletePost(post.id).then(() => router.push("/"));
  };

  if (error) {
    return (
      <div className="container">
        <p className={styles.error} role="alert">
          게시글을 찾을 수 없습니다.
        </p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container">
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  const isAuthor = user != null && user.id === post.author_id;

  return (
    <div className="container">
      <article className={styles.article}>
        <header className={styles.head}>
          <h1 className={styles.title}>{post.title}</h1>
          <span className={styles.date}>
            {new Date(post.created_at).toLocaleDateString("ko-KR")}
          </span>
        </header>
        <p className={styles.body}>{post.body}</p>
        {isAuthor && (
          <button type="button" className={styles.deleteButton} onClick={onDelete}>
            삭제
          </button>
        )}
      </article>

      <section className={styles.comments}>
        <h2 className={styles.commentsTitle}>댓글</h2>
        <CommentList
          postId={post.id}
          currentUserId={user?.id ?? null}
          refreshKey={commentsVersion}
        />
        <CommentForm postId={post.id} onCreated={() => setCommentsVersion((v) => v + 1)} />
      </section>
    </div>
  );
}
