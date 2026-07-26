"use client";

import { useState } from "react";
import ComingSoonModal from "./ComingSoonModal";
import styles from "./LoginButtons.module.css";

// 소셜 로그인(OAuth) 키 발급 전까지는 클릭 시 준비중 안내만 보여준다.
// 키가 준비되면 버튼을 <a href={loginUrl("google" | "kakao")}> 로 되돌린다.
export default function LoginButtons() {
  const [showComingSoon, setShowComingSoon] = useState(false);

  return (
    <div className={styles.buttons}>
      <button
        type="button"
        className={`${styles.button} ${styles.google}`}
        onClick={() => setShowComingSoon(true)}
      >
        Google로 시작하기
      </button>
      <button
        type="button"
        className={`${styles.button} ${styles.kakao}`}
        onClick={() => setShowComingSoon(true)}
      >
        카카오로 시작하기
      </button>
      <ComingSoonModal open={showComingSoon} onClose={() => setShowComingSoon(false)} />
    </div>
  );
}
