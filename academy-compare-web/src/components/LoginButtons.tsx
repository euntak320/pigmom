import { loginUrl } from "@/lib/api";
import styles from "./LoginButtons.module.css";

export default function LoginButtons() {
  return (
    <div className={styles.buttons}>
      <a href={loginUrl("google")} className={`${styles.button} ${styles.google}`}>
        Google로 시작하기
      </a>
      <a href={loginUrl("kakao")} className={`${styles.button} ${styles.kakao}`}>
        카카오로 시작하기
      </a>
    </div>
  );
}
