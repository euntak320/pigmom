import type { Metadata } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import Link from "next/link";
import UserMenu from "@/components/UserMenu";
import "./globals.css";
import styles from "./layout.module.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const jua = Jua({
  variable: "--font-jua",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "학원비교 — 공시 데이터로 비교하는 우리 동네 학원",
  description:
    "학원정보공시 공식 데이터를 기반으로 동네 학원을 검색하고 수강료·정원·강사 수를 비교하세요.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${jua.variable}`}>
      <body className={styles.body}>
        <header className={styles.header}>
          <div className={`container ${styles.headerInner}`}>
            <Link href="/" className={styles.logo}>
              <span aria-hidden="true">🏫</span> 학원
              <span className={styles.logoAccent}>비교</span>
            </Link>
            <div className={styles.headerRight}>
              <nav className={styles.nav}>
                <Link href="/">홈</Link>
                <Link href="/academies">학원 찾기</Link>
              </nav>
              <UserMenu />
            </div>
          </div>
        </header>
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <div className="container">
            <p>
              <span aria-hidden="true">🧾</span> 데이터 출처: 학원정보공시(NEIS)
              공식 공시 데이터 · 공시된 정량 수치만 제공하며 추천·평가 정보는
              포함하지 않아요.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
