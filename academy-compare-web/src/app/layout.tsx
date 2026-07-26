import type { Metadata } from "next";
import { Jua } from "next/font/google";
import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import UserMenu from "@/components/UserMenu";
import "./globals.css";
import styles from "./layout.module.css";

const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-logo",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://euntak320.dothome.co.kr"),
  title: "다니GO — 학원 비교",
  description:
    "수강료·후기·합격 실적까지, 흩어진 학원 정보를 한 곳에서 비교하는 가장 쉬운 방법. 학원정보공시(NEIS) 데이터를 기반으로 합니다.",
  openGraph: {
    title: "다니GO — 학원 비교",
    description: "우리 아이 학원, 비교하고 결정하세요. 학원정보공시 데이터 기반 학원 비교 서비스.",
    url: "/",
    siteName: "다니GO",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "다니GO — 학원 비교" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "다니GO — 학원 비교",
    description: "우리 아이 학원, 비교하고 결정하세요.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={jua.variable}>
      <body className={styles.body}>
        <header className={styles.header}>
          <div className={`container ${styles.headerInner}`}>
            <Link href="/" className={styles.logo}>
              <svg
                className={styles.logoIcon}
                viewBox="0 0 96 96"
                aria-hidden="true"
                focusable="false"
              >
                <rect width="96" height="96" rx="22" fill="#17c3a3" />
                <path
                  d="M40 26v-4a8 8 0 0 1 16 0v4"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <rect x="26" y="26" width="44" height="46" rx="12" fill="#fff" />
                <rect x="34" y="50" width="28" height="16" rx="5" fill="#17c3a3" />
                <rect x="43" y="50" width="10" height="7" rx="2.5" fill="#fff" />
              </svg>
              <span>
                다니<b className={styles.logoAccent}>GO</b>
              </span>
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
                © 2026 다니<b className={styles.logoAccent}>GO</b>(Danigo)
              </span>
              <nav className={styles.footerNav}>
                <Link href="/about">서비스 소개</Link>
                <Link href="/support">문의하기</Link>
                <Link href="/notices">공지사항</Link>
                <Link href="/terms">이용약관</Link>
                <Link href="/privacy">개인정보처리방침</Link>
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
