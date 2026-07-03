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
  title: "돼지엄마 — 우리 동네 학부모 커뮤니티",
  description:
    "동네 학부모들과 학원·과외 정보를 나누고 모임에 가입해 보세요. 학원정보공시 기반 학원 검색·비교 기능도 함께 제공합니다.",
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
              <span aria-hidden="true">🐷</span> 돼지
              <span className={styles.logoAccent}>엄마</span>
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
              <span aria-hidden="true">💬</span> 게시글·댓글은 동네 학부모들이 직접
              작성한 정보이며, 학원정보공시(NEIS) 공식 데이터와는 별개입니다.
            </p>
            <p>
              <span aria-hidden="true">🧾</span> 학원 찾기·비교 기능은 학원정보공시
              공시된 정량 수치만 제공하며 추천·평가 정보는 포함하지 않아요.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
