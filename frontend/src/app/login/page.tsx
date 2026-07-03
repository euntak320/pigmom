import LoginButtons from "@/components/LoginButtons";
import styles from "./page.module.css";

export default function LoginPage() {
  return (
    <div className={`container ${styles.wrap}`}>
      <h1 className={styles.title}>돼지엄마 시작하기</h1>
      <p className={styles.subtitle}>
        우리 동네 학부모들과 학원·과외 정보를 나눠보세요.
      </p>
      <LoginButtons />
    </div>
  );
}
