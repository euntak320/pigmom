import type { Metadata } from "next";
import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import UserMenu from "@/components/UserMenu";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "다니고 — 학원 비교",
  description:
    "수강료·후기·합격 실적까지, 흩어진 학원 정보를 한 곳에서 비교하는 가장 쉬운 방법. 학원정보공시(NEIS) 데이터를 기반으로 합니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={styles.body}>
        <header className={styles.header}>
          <div className={`container ${styles.headerInner}`}>
            <Link href="/" className={styles.logo}>
              다니<b className={styles.logoAccent}>고</b>
            </Link>
            <NavLinks />
            <UserMenu />
          </div>
        </header>
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <div className={`container ${styles.footerInner}`}>
            <div className={styles.footerLeft}>
              <span className={styles.footerBrand}>
                © 2026 다니<b className={styles.logoAccent}>고</b>(Danigo)
              </span>
              <nav className={styles.footerNav}>
                <Link href="/notices">공지사항</Link>
              </nav>
            </div>
            <p className={styles.footerNote}>
              학원 찾기·비교 정보는 학원정보공시(NEIS)에 공시된 정량 수치만 제공하며, 추천·평가
              정보는 포함하지 않습니다. 리뷰는 이용자가 직접 남긴 의견으로 공식 데이터와는
              별개입니다.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
