"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe, logout as apiLogout } from "@/lib/api";
import type { User } from "@/lib/types";
import styles from "./UserMenu.module.css";

export default function UserMenu() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    apiLogout().finally(() => setUser(null));
  };

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <Link href="/login" className={styles.loginLink}>
        로그인
      </Link>
    );
  }

  return (
    <div className={styles.menu}>
      <span className={styles.nickname}>{user.nickname}님</span>
      <button type="button" className={styles.logout} onClick={handleLogout}>
        로그아웃
      </button>
    </div>
  );
}
