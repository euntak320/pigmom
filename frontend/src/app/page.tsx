import HomeCarousel from "@/components/HomeCarousel";
import RegionSelector from "@/components/RegionSelector";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className="container">
      <section className={styles.hero}>
        <h1 className={styles.title}>
          우리 동네 학원,
          <br />
          <em className={styles.titleAccent}>공시 데이터</em>로 비교하세요
        </h1>
        <p className={styles.subtitle}>
          학원정보공시 공식 데이터 기반 — 초등·중등 학원의 수강료, 정원, 강사
          수를 있는 그대로 보여 드립니다.
        </p>
      </section>

      <section className={styles.searchCard} aria-label="지역으로 학원 찾기">
        <h2 className={styles.sectionTitle}>지역으로 학원 찾기</h2>
        <RegionSelector />
      </section>

      <section className={styles.features} aria-label="서비스 소개">
        <HomeCarousel />
      </section>
    </div>
  );
}
