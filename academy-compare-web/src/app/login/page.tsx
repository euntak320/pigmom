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
            다니<b>고</b>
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
          <div className={styles.mk2}>로그인</div>
          <p className={styles.sub}>다니고 계정으로 학원 비교를 이어가세요</p>
          <LoginButtons />
        </div>
      </div>
    </div>
  );
}
