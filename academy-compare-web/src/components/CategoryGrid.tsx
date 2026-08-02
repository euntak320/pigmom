"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAcademyFields } from "@/lib/api";
import { groupFieldsByDisplayName, type CategoryGroup } from "@/lib/categoryLabels";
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

function groupEmoji(group: CategoryGroup): string {
  return CATEGORY_EMOJI[group.fieldNames[0]] ?? "📁";
}

function groupHref(group: CategoryGroup): string {
  const query = group.fieldNames
    .map((name) => `field_name=${encodeURIComponent(name)}`)
    .join("&");
  return `/academies?${query}`;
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

// 학부모가 자녀 사교육으로 바로 떠올리는 계열만 기본 노출하고, 성인 직업훈련·평생교육
// 성격이 강한 계열(인문사회·종합·직업기술·특수교육·기타)은 "더보기"로 접어둔다.
const PRIMARY_FIELDS = new Set([
  "입시.검정 및 보습",
  "예능(대)",
  "기예(대)",
  "국제화",
  "정보",
  "독서실",
]);

function isPrimaryGroup(group: CategoryGroup): boolean {
  return group.fieldNames.some((name) => PRIMARY_FIELDS.has(name));
}

export default function CategoryGrid() {
  const [fields, setFields] = useState<string[] | null>(null);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);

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

  const groups = groupFieldsByDisplayName(fields);
  const primaryGroups = groups.filter(isPrimaryGroup);
  const secondaryGroups = groups.filter((g) => !isPrimaryGroup(g));
  const visibleGroups = expanded ? [...primaryGroups, ...secondaryGroups] : primaryGroups;

  return (
    <>
      <div className={styles.grid}>
        {visibleGroups.map((group) => (
          <Link key={group.displayName} href={groupHref(group)} className={styles.card}>
            <div className={styles.icon}>
              <span aria-hidden="true">{groupEmoji(group)}</span>
            </div>
            <div className={styles.name}>{group.displayName}</div>
          </Link>
        ))}
      </div>
      {secondaryGroups.length > 0 && (
        <button
          type="button"
          className={styles.moreBtn}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "접기" : "더보기"}
        </button>
      )}
    </>
  );
}
