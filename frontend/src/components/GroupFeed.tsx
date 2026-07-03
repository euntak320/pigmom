"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMyGroups } from "@/lib/api";
import type { Group } from "@/lib/types";
import PostList from "./PostList";
import styles from "./GroupFeed.module.css";

export default function GroupFeed({ regionId }: { regionId: number }) {
  const [result, setResult] = useState<{
    id: number;
    group?: Group | null;
    error?: true;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMyGroups()
      .then((groups) => {
        if (cancelled) return;
        const group = groups.find((g) => g.region_id === regionId) ?? null;
        setResult({ id: regionId, group });
      })
      .catch(() => {
        if (!cancelled) setResult({ id: regionId, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [regionId]);

  const current = result && result.id === regionId ? result : null;

  if (current?.error) {
    return (
      <div className="container">
        <p className={styles.hint}>
          모임 정보를 확인하려면 먼저 <Link href="/login">로그인</Link>해 주세요.
        </p>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="container">
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  if (!current.group) {
    return (
      <div className="container">
        <p className={styles.hint}>
          아직 가입하지 않은 동네 모임이에요.{" "}
          <Link href="/">홈으로 돌아가 모임에 가입</Link>해 주세요.
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className={styles.title}>{current.group.name}</h1>
      <PostList groupId={current.group.id} />
    </div>
  );
}
