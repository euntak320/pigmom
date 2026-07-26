"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createPost,
  fetchGroupByRegion,
  fetchMe,
  fetchMyGroups,
  fetchPosts,
  joinGroup,
} from "@/lib/api";
import type { Group, Post, User } from "@/lib/types";
import RegionPicker from "@/components/RegionPicker";
import styles from "./CommunityView.module.css";

export const DEFAULT_REGION = {
  sidoId: 5,
  sigunguId: 57,
  name: "노원구",
};

export function formatPostDate(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "방금 전";
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  return date.toLocaleDateString("ko-KR");
}

export default function CommunityView({
  regionId,
  regionName,
  isDefaultRegion = false,
}: {
  regionId?: number;
  regionName?: string;
  isDefaultRegion?: boolean;
}) {
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [myGroups, setMyGroups] = useState<Group[]>([]);
  const [group, setGroup] = useState<Group | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(regionId != null);
  const [writing, setWriting] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const loadBoard = useCallback((rid: number) => {
    setLoading(true);
    setError(null);
    fetchGroupByRegion(rid)
      .then((g) => {
        setGroup(g);
        if (!g) {
          setPosts([]);
          return null;
        }
        return fetchPosts({ groupId: g.id, limit: 50 }).then((page) => setPosts(page.items));
      })
      .catch(() => setError("게시판을 불러오지 못했습니다."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (regionId == null) return;
    setGroup(null);
    setPosts([]);
    loadBoard(regionId);
  }, [regionId, loadBoard]);

  const onSearch = (rid: number, name: string) => {
    router.replace(
      `/community?region_id=${rid}&region_name=${encodeURIComponent(name)}`,
      { scroll: false },
    );
  };

  const isMember = group != null && myGroups.some((g) => g.id === group.id);

  const onJoin = () => {
    if (regionId == null) return;
    joinGroup(regionId)
      .then((g) => {
        setGroup(g);
        setMyGroups((prev) => (prev.some((mg) => mg.id === g.id) ? prev : [...prev, g]));
        setWriting(true);
      })
      .catch(() => setError("모임 가입에 실패했습니다."));
  };

  const canSubmit = title.trim().length > 0 && body.trim().length > 0 && !submitting;

  const onSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || group == null) return;
    setSubmitting(true);
    createPost({ groupId: group.id, title: title.trim(), body: body.trim() })
      .then((post) => {
        setPosts((prev) => [post, ...prev]);
        setTitle("");
        setBody("");
        setWriting(false);
      })
      .catch(() => setError("글 등록에 실패했습니다."))
      .finally(() => setSubmitting(false));
  };

  return (
    <div className={`container ${styles.wrap}`}>
      <section>
        <h1 className={styles.title}>동네 커뮤니티</h1>
        <p className={styles.sub}>
          같은 동네 학부모들과 학원 정보와 경험을 나누는 공간이에요. 글 읽기는
          누구나, 글쓰기는 로그인 후 동네 모임에 가입하면 할 수 있어요.
        </p>
        <div className={styles.pickerBox}>
          <RegionPicker
            compact
            onSearch={onSearch}
            autoSubmit
            defaultSidoId={isDefaultRegion ? DEFAULT_REGION.sidoId : undefined}
            defaultSigunguId={isDefaultRegion ? DEFAULT_REGION.sigunguId : undefined}
          />
        </div>
      </section>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {regionId == null && (
        <p className={styles.hint}>지역을 선택하면 동네 게시판이 열립니다.</p>
      )}

      {loading && <p className={styles.hint}>게시판을 불러오는 중…</p>}

      {!loading && regionId != null && (
        <section className={styles.board}>
          <div className={styles.boardHead}>
            <h2 className={styles.boardTitle}>
              {group?.name ?? `${regionName ?? "우리 동네"} 모임`}
            </h2>
            {me == null ? (
              <Link href="/login" className={styles.joinBtn}>
                로그인하고 글쓰기
              </Link>
            ) : isMember ? (
              <button
                type="button"
                className={styles.writeBtn}
                onClick={() => setWriting((w) => !w)}
              >
                {writing ? "닫기" : "글쓰기"}
              </button>
            ) : (
              <button type="button" className={styles.joinBtn} onClick={onJoin}>
                모임 가입하고 글쓰기
              </button>
            )}
          </div>

          {writing && isMember && (
            <form className={styles.form} onSubmit={onSubmitPost}>
              <input
                type="text"
                className={styles.input}
                placeholder="제목"
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                className={styles.textarea}
                placeholder="동네 학부모들과 나누고 싶은 이야기를 적어주세요."
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
              <button type="submit" className={styles.submit} disabled={!canSubmit}>
                {submitting ? "등록 중…" : "글 등록"}
              </button>
            </form>
          )}

          {posts.length === 0 ? (
            <p className={styles.empty}>
              아직 글이 없어요. 첫 번째 이야기를 남겨보세요!
            </p>
          ) : (
            <ul className={styles.postList}>
              {posts.map((post) => (
                <li key={post.id} className={styles.postItem}>
                  <Link href={`/community/post?id=${post.id}`} className={styles.postLink}>
                    <span className={styles.postTitle}>{post.title}</span>
                    <span className={styles.postMeta}>
                      {post.author_nickname ?? "익명"} · {formatPostDate(post.created_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <p className={styles.note}>
        커뮤니티 글은 이용자 개인의 의견이며 학원정보공시 데이터와는 무관합니다.
        사실과 다른 내용으로 특정 학원의 명예를 훼손하는 글은 이용약관에 따라
        제재될 수 있습니다.
      </p>
    </div>
  );
}
