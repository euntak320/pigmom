"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  createPostComment,
  fetchMe,
  fetchMyGroups,
  fetchPost,
  fetchPostComments,
} from "@/lib/api";
import type { Group, Post, PostComment, User } from "@/lib/types";
import { ChevronLeftIcon } from "@/components/icons";
import { formatPostDate } from "@/components/CommunityView";
import styles from "./PostDetailView.module.css";

export default function PostDetailView({ id }: { id: number }) {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [me, setMe] = useState<User | null>(null);
  const [myGroups, setMyGroups] = useState<Group[]>([]);
  const [error, setError] = useState(false);
  const [commentBody, setCommentBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState(false);
  const validId = Number.isInteger(id);

  useEffect(() => {
    if (!validId) return;
    let cancelled = false;
    Promise.all([fetchPost(id), fetchPostComments(id)])
      .then(([p, cs]) => {
        if (cancelled) return;
        setPost(p);
        setComments(cs);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id, validId]);

  useEffect(() => {
    fetchMe()
      .then((u) => {
        setMe(u);
        return fetchMyGroups();
      })
      .then(setMyGroups)
      .catch(() => {
        // 비로그인 — 읽기는 가능
      });
  }, []);

  if (!validId || error) {
    return (
      <div className={`container ${styles.wrap}`}>
        <p className={styles.error} role="alert">
          글을 찾을 수 없습니다.
        </p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={`container ${styles.wrap}`}>
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  const isMember = myGroups.some((g) => g.id === post.group_id);
  const canSubmit = commentBody.trim().length > 0 && !submitting;

  const onSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setCommentError(false);
    createPostComment(post.id, commentBody.trim())
      .then((c) => {
        setComments((prev) => [...prev, c]);
        setCommentBody("");
      })
      .catch(() => setCommentError(true))
      .finally(() => setSubmitting(false));
  };

  return (
    <div className={`container ${styles.wrap}`}>
      <Link href="/community" className={styles.back}>
        <ChevronLeftIcon size={15} /> 커뮤니티로
      </Link>

      <article className={styles.post}>
        <h1 className={styles.title}>{post.title}</h1>
        <p className={styles.meta}>
          {post.author_nickname ?? "익명"} · {formatPostDate(post.created_at)}
        </p>
        <p className={styles.body}>{post.body}</p>
      </article>

      <section className={styles.commentsSection}>
        <h2 className={styles.commentsTitle}>댓글 {comments.length}</h2>
        {comments.length > 0 && (
          <ul className={styles.commentList}>
            {comments.map((c) => (
              <li key={c.id} className={styles.comment}>
                <span className={styles.commentMeta}>
                  {c.author_nickname ?? "익명"} · {formatPostDate(c.created_at)}
                </span>
                <p className={styles.commentBody}>{c.body}</p>
              </li>
            ))}
          </ul>
        )}

        {me == null ? (
          <p className={styles.commentHint}>
            <Link href="/login" className={styles.inlineLink}>
              로그인
            </Link>
            하면 댓글을 남길 수 있어요.
          </p>
        ) : !isMember ? (
          <p className={styles.commentHint}>
            이 동네 모임에 가입하면 댓글을 남길 수 있어요.{" "}
            <Link href="/community" className={styles.inlineLink}>
              커뮤니티에서 가입하기
            </Link>
          </p>
        ) : (
          <form className={styles.commentForm} onSubmit={onSubmitComment}>
            <textarea
              className={styles.commentInput}
              placeholder="댓글을 남겨보세요."
              rows={3}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
            />
            {commentError && (
              <p className={styles.error} role="alert">
                댓글 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.
              </p>
            )}
            <button type="submit" className={styles.submit} disabled={!canSubmit}>
              {submitting ? "등록 중…" : "댓글 등록"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
