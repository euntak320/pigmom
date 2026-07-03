"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchPosts } from "@/lib/api";
import type { Post } from "@/lib/types";
import PostCard from "./PostCard";
import styles from "./PostList.module.css";

const PAGE_SIZE = 20;

export default function PostList({ groupId }: { groupId: number }) {
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    total?: number;
    posts?: Post[];
    error?: true;
  } | null>(null);

  const queryKey = `${groupId}|${page}`;

  useEffect(() => {
    let cancelled = false;
    fetchPosts({ groupId, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then(({ total, items }) => {
        if (!cancelled) setResult({ key: queryKey, total, posts: items });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: queryKey, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [groupId, page, queryKey]);

  const current = result && result.key === queryKey ? result : null;
  const posts = current?.posts ?? null;
  const total = current?.total ?? 0;
  const error = current?.error ?? false;
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);

  return (
    <div>
      <div className={styles.head}>
        <Link href={`/posts/new?group_id=${groupId}`} className={styles.writeButton}>
          글쓰기
        </Link>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          게시글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}
      {!error && posts == null && <p className={styles.hint}>불러오는 중…</p>}
      {!error && posts != null && posts.length === 0 && (
        <p className={styles.hint}>아직 게시글이 없습니다. 첫 글을 남겨보세요.</p>
      )}

      <ul className={styles.list}>
        {(posts ?? []).map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </ul>

      {total > PAGE_SIZE && (
        <nav className={styles.pagination} aria-label="페이지 이동">
          <button
            type="button"
            className={styles.pageButton}
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            이전
          </button>
          <span className={styles.pageInfo}>
            {page + 1} / {lastPage + 1}
          </span>
          <button
            type="button"
            className={styles.pageButton}
            disabled={page >= lastPage}
            onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
          >
            다음
          </button>
        </nav>
      )}
    </div>
  );
}
