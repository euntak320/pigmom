import { loginUrl } from "@/lib/api";
import styles from "./LoginButtons.module.css";

export default function LoginButtons() {
  return (
    <div className={styles.buttons}>
      <a className={`${styles.button} ${styles.google}`} href={loginUrl("google")}>
        Google로 시작하기
      </a>
      <a className={`${styles.button} ${styles.kakao}`} href={loginUrl("kakao")}>
        카카오로 시작하기
      </a>
    </div>
  );
}
