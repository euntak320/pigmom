"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchMe, fetchMyInquiries, logout as apiLogout } from "@/lib/api";
import { buildCompareHref } from "@/lib/compare";
import { useCompareCart } from "@/lib/useCompareCart";
import { useFavorites } from "@/lib/useFavorites";
import type { Inquiry, User } from "@/lib/types";
import { HeartIcon, ScaleIcon } from "@/components/icons";
import styles from "./page.module.css";

export default function MyPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const { ids: compareIds, names: compareNames } = useCompareCart();
  const { items: favorites, toggle: toggleFavorite } = useFavorites();

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        if (!cancelled) router.replace("/login");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchMyInquiries()
      .then((list) => {
        if (!cancelled) setInquiries(list);
      })
      .catch(() => {
        // 문의 내역은 부가 정보라 실패해도 마이페이지 자체는 그대로 보여준다.
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleLogout = () => {
    // UserMenu(헤더)는 별도로 로그인 상태를 들고 있어서, 라우터 이동만으로는
    // 헤더가 갱신되지 않는다. 전체 새로고침으로 함께 초기화한다.
    apiLogout().finally(() => {
      window.location.href = "/";
    });
  };

  if (loading) {
    return (
      <div className={`container ${styles.wrap}`}>
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={`container ${styles.wrap}`}>
      <h1 className={styles.title}>마이페이지</h1>

      <section className={styles.profile}>
        {user.profile_image_url ? (
          <Image
            src={user.profile_image_url}
            alt=""
            width={64}
            height={64}
            className={styles.avatar}
            unoptimized
          />
        ) : (
          <div className={styles.avatarPh}>{user.nickname.slice(0, 1)}</div>
        )}
        <div className={styles.profileInfo}>
          <div className={styles.nickname}>{user.nickname}</div>
          <div className={styles.email}>{user.email ?? "이메일 정보 없음"}</div>
        </div>
        <button type="button" className={styles.logout} onClick={handleLogout}>
          로그아웃
        </button>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            <ScaleIcon size={16} /> 비교함
          </h2>
          <span className={styles.cardCount}>{compareIds.length}곳</span>
        </div>
        {compareIds.length === 0 ? (
          <p className={styles.empty}>
            아직 담아둔 학원이 없어요.{" "}
            <Link href="/academies" className={styles.inlineLink}>
              학원 찾으러 가기
            </Link>
          </p>
        ) : (
          <>
            <p className={styles.compareNames}>{compareNames.join(" · ")}</p>
            <Link href={buildCompareHref(compareIds)} className={styles.cardLink}>
              비교하러 가기
            </Link>
          </>
        )}
      </section>

      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>
            <HeartIcon size={15} /> 찜한 학원
          </h2>
          <span className={styles.cardCount}>{favorites.length}곳</span>
        </div>
        {favorites.length === 0 ? (
          <p className={styles.empty}>
            아직 찜한 학원이 없어요. 학원 카드의 하트를 눌러 관심 학원을
            모아보세요.
          </p>
        ) : (
          <ul className={styles.favList}>
            {favorites.map((fav) => (
              <li key={fav.id} className={styles.favItem}>
                <Link href={`/academy?id=${fav.id}`} className={styles.favName}>
                  {fav.name}
                </Link>
                <button
                  type="button"
                  className={styles.favRemove}
                  aria-label={`${fav.name} 찜 해제`}
                  onClick={() => toggleFavorite(fav.id, fav.name)}
                >
                  <HeartIcon size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>내 문의 내역</h2>
          <span className={styles.cardCount}>{inquiries.length}건</span>
        </div>
        {inquiries.length === 0 ? (
          <p className={styles.empty}>
            접수한 문의가 없어요.{" "}
            <Link href="/support" className={styles.inlineLink}>
              문의하러 가기
            </Link>
          </p>
        ) : (
          <ul className={styles.inqList}>
            {inquiries.map((inq) => (
              <li key={inq.id} className={styles.inqItem}>
                <div className={styles.inqHead}>
                  <span className={styles.inqTitle}>{inq.title}</span>
                  <span
                    className={`${styles.inqStatus} ${inq.status === "done" ? styles.inqStatusDone : ""}`}
                  >
                    {inq.status === "received"
                      ? "접수"
                      : inq.status === "in_progress"
                        ? "처리중"
                        : "완료"}
                  </span>
                </div>
                <span className={styles.inqDate}>
                  {new Date(inq.created_at).toLocaleDateString("ko-KR")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className={styles.note}>
        후기는 로그인 여부와 관계없이 학원 상세 페이지에서 닉네임으로 남길 수 있어요. 계정에
        연결된 내 후기 모아보기는 아직 준비 중입니다.
      </p>
    </div>
  );
}
