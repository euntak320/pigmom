"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe, logout as apiLogout } from "@/lib/api";
import type { User } from "@/lib/types";
import ComingSoonModal from "./ComingSoonModal";
import styles from "./UserMenu.module.css";

export default function UserMenu() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showComingSoon, setShowComingSoon] = useState(false);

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
      <div className={styles.actions}>
        <button type="button" className={styles.ghost} onClick={() => setShowComingSoon(true)}>
          로그인
        </button>
        <button type="button" className={styles.solid} onClick={() => setShowComingSoon(true)}>
          회원가입
        </button>
        <ComingSoonModal open={showComingSoon} onClose={() => setShowComingSoon(false)} />
      </div>
    );
  }

  return (
    <div className={styles.menu}>
      <Link href="/mypage" className={styles.nickname}>
        {user.nickname}님
      </Link>
      <button type="button" className={styles.logout} onClick={handleLogout}>
        로그아웃
      </button>
    </div>
  );
}
