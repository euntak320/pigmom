"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAcademyFields } from "@/lib/api";
import styles from "./CategoryGrid.module.css";

const COLOR_CLASSES = ["c1", "c2", "c3", "c4", "c5", "c6"];

function FolderIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19V5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2Z" />
      <path d="M8 7h7M8 11h7" />
    </svg>
  );
}

export default function CategoryGrid() {
  const [fields, setFields] = useState<string[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchAcademyFields()
      .then(setFields)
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
      {fields.map((name, i) => (
        <Link
          key={name}
          href={`/academies?field_name=${encodeURIComponent(name)}`}
          className={styles.card}
        >
          <div className={`${styles.icon} ${styles[COLOR_CLASSES[i % COLOR_CLASSES.length]]}`}>
            <FolderIcon />
          </div>
          <div className={styles.name}>{name}</div>
        </Link>
      ))}
    </div>
  );
}
