"use client";

import styles from "./ComingSoonModal.module.css";

export default function ComingSoonModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="coming-soon-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.emoji} aria-hidden="true">
          🚧
        </div>
        <h3 id="coming-soon-title" className={styles.title}>
          준비 중입니다
        </h3>
        <p className={styles.desc}>
          로그인·회원가입 기능을 준비하고 있어요.
          <br />
          조금만 기다려 주세요!
        </p>
        <button type="button" className={styles.confirm} onClick={onClose} autoFocus>
          확인
        </button>
      </div>
    </div>
  );
}
