"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAcademyFields } from "@/lib/api";
import { categoryDisplayName } from "@/lib/categoryLabels";
import styles from "./CategoryGrid.module.css";

// 학원정보공시 등록 계열명에 맞춘 아이콘 — 새 계열명이 추가되면 fallback(📁)으로 표시된다.
const CATEGORY_EMOJI: Record<string, string> = {
  "국제화": "🌍",
  "기예(대)": "🎭",
  "기타(대)": "🔖",
  "독서실": "📖",
  "예능(대)": "🎨",
  "인문사회(대)": "🏛️",
  "입시.검정 및 보습": "✏️",
  "정보": "💻",
  "종합(대)": "🎓",
  "직업기술": "🛠️",
  "특수교육(대)": "🧩",
};

function categoryEmoji(name: string): string {
  return CATEGORY_EMOJI[name] ?? "📁";
}

// 노출 우선순위: 1) 국영수(입시·보습) 2) 예체능(기예·예능) 3) 그 외 나머지(원래 순서 유지)
const PRIORITY_GROUPS: string[][] = [["입시.검정 및 보습"], ["기예(대)", "예능(대)"]];

function categoryPriority(name: string): number {
  const rank = PRIORITY_GROUPS.findIndex((group) => group.includes(name));
  return rank === -1 ? PRIORITY_GROUPS.length : rank;
}

function sortByPriority(fields: string[]): string[] {
  return [...fields].sort((a, b) => categoryPriority(a) - categoryPriority(b));
}

export default function CategoryGrid() {
  const [fields, setFields] = useState<string[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchAcademyFields()
      .then((names) => setFields(sortByPriority(names)))
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <p className={styles.hint} role="alert">
        분야 정보를 불러오지 못했습니다.
      </p>
    );
  }

  if (!fields) {
    return <p className={styles.hint}>불러오는 중…</p>;
  }

  return (
    <div className={styles.grid}>
      {fields.map((name) => (
        <Link
          key={name}
          href={`/academies?field_name=${encodeURIComponent(name)}`}
          className={styles.card}
        >
          <div className={styles.icon}>
            <span aria-hidden="true">{categoryEmoji(name)}</span>
          </div>
          <div className={styles.name}>{categoryDisplayName(name)}</div>
        </Link>
      ))}
    </div>
  );
}
