"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import styles from "./HomeHero.module.css";

export default function HomeHero() {
  const router = useRouter();
  const [q, setQ] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const keyword = q.trim();
    if (!keyword) return;
    router.push(`/academies?q=${encodeURIComponent(keyword)}`);
  };

  return (
    <section className={styles.hero}>
      <div className={`container ${styles.heroInner}`}>
        <h1 className={styles.title}>
          우리 아이에게 맞는
          <br />
          <em className={styles.titleAccent}>학원</em>, 비교하고 결정하세요
        </h1>
        <p className={styles.subtitle}>
          수강료·정원·강사 수까지 — 학원정보공시 데이터를 한 곳에서 비교하는 가장 쉬운 방법.
        </p>
        <div className={styles.searchWrap}>
          <form className={styles.searchPill} onSubmit={onSubmit}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="검색어를 입력해주세요"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button type="submit" className={styles.searchButton}>
              학원 찾기
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
