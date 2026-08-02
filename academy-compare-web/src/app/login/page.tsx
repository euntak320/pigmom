import Link from "next/link";
import LoginButtons from "@/components/LoginButtons";
import styles from "./page.module.css";

export default function LoginPage() {
  return (
    <div className={styles.wrap}>
      <div className={styles.visual}>
        <div className={`${styles.blob} ${styles.b1}`} />
        <div className={`${styles.blob} ${styles.b2}`} />
        <div className={styles.msg}>
          <div className={styles.mk}>
            다니<b>GO</b>
          </div>
          <p>
            학원, 비교하고
            <br />
            똑똑하게 선택하세요
          </p>
        </div>
      </div>
      <div className={styles.formWrap}>
        <div className={styles.form}>
          <div className={styles.mk2}>로그인·회원가입</div>
          <p className={styles.sub}>구글 또는 카카오 계정으로 3초 만에 시작하세요</p>
          <LoginButtons />
          <p className={styles.terms}>
            로그인 시 <Link href="/terms">이용약관</Link> 및{" "}
            <Link href="/privacy">개인정보처리방침</Link>에 동의하는 것으로 간주됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
