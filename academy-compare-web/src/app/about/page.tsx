import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "서비스 소개 — 다니GO",
  description:
    "다니GO는 학원정보공시(NEIS) 데이터를 기반으로 학원 정보를 있는 그대로 비교하는 서비스입니다. 순위와 추천 없이, 공시된 수치만 보여드립니다.",
};

const PRINCIPLES = [
  {
    title: "공시 데이터만 보여드립니다",
    body: "수강료·정원·강사 수 등 모든 정량 정보는 학원정보공시(NEIS)에 공시된 자료를 가공 없이 그대로 가져옵니다. 다니GO가 임의로 만들어내는 숫자는 없습니다.",
  },
  {
    title: "순위를 매기지 않습니다",
    body: "\"1등 학원\", \"추천 학원\"은 다니GO에 없습니다. 검색과 비교의 정렬 기준도 공시된 수치뿐이며, 광고비를 받고 특정 학원을 앞세우지 않습니다.",
  },
  {
    title: "리뷰는 데이터와 분리합니다",
    body: "이용자가 남긴 후기와 평점은 공식 공시 정보와 명확히 구분해서 보여드립니다. 후기는 개인의 의견이며, 공시 수치에 어떤 영향도 주지 않습니다.",
  },
];

const FEATURES = [
  {
    href: "/academies",
    title: "학원 찾기",
    body: "지역과 분야를 골라 우리 동네 학원을 공시 정보와 함께 살펴봅니다.",
  },
  {
    href: "/compare",
    title: "학원 비교",
    body: "최대 4곳을 비교함에 담아 수강료·정원·강사 수를 나란히 확인합니다.",
  },
  {
    href: "/stats",
    title: "수강료 시세",
    body: "지역·분야별 수강료 중앙값으로 우리 동네 시세를 가늠해 봅니다.",
  },
];

export default function AboutPage() {
  return (
    <div className={`container ${styles.wrap}`}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          학원 정보, 있는 그대로 보여드립니다
        </h1>
        <p className={styles.lead}>
          다니GO는 흩어져 있는 학원 정보를 한곳에 모아 비교하는 서비스입니다.
          화려한 광고 문구 대신, 학원정보공시(NEIS)에 공시된 수치를 그대로
          보여드립니다. 판단은 언제나 학부모와 학생의 몫이라고 믿기 때문입니다.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>다니GO의 세 가지 원칙</h2>
        <div className={styles.cards}>
          {PRINCIPLES.map((p, i) => (
            <div key={p.title} className={styles.card}>
              <span className={styles.cardIndex}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={styles.cardTitle}>{p.title}</h3>
              <p className={styles.cardBody}>{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>데이터는 어디서 오나요?</h2>
        <div className={styles.dataBox}>
          <p className={styles.paragraph}>
            모든 정량 정보는 교육부 학원정보공시(NEIS, open.neis.go.kr)에 학원이
            직접 공시한 자료를 기반으로 합니다. 학원 등록 상태, 교습 분야와
            과정, 정원, 강사 수, 과정별 수강료가 여기에 포함됩니다.
          </p>
          <p className={styles.paragraph}>
            공시 자료의 특성상 실제 운영 정보와 시차가 있거나 다를 수 있습니다.
            수강 결정 전에는 반드시 해당 학원 또는 관할 교육청에 최신 정보를
            확인해 주세요. 잘못된 정보를 발견하셨다면{" "}
            <Link href="/support" className={styles.inlineLink}>
              문의하기
            </Link>
            에서 정보 정정을 요청해 주시면 확인 후 반영하겠습니다.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>이런 기능을 쓸 수 있어요</h2>
        <div className={styles.features}>
          {FEATURES.map((f) => (
            <Link key={f.href} href={f.href} className={styles.feature}>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureBody}>{f.body}</p>
              <span className={styles.featureCta}>바로가기 →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
