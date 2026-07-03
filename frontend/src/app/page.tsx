import HomeCarousel from "@/components/HomeCarousel";
import JoinGroupPanel from "@/components/JoinGroupPanel";
import RegionSelector from "@/components/RegionSelector";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className="container">
      <section className={styles.hero}>
        <p className={styles.heroEyebrow}>
          <span aria-hidden="true">👩‍👧</span> 초등·중등 자녀를 둔 학부모님을 위한
        </p>
        <h1 className={styles.title}>
          우리 아이 학원,
          <br />
          <em className={styles.titleAccent}>공시 데이터</em>로 꼼꼼하게
        </h1>
        <p className={styles.subtitle}>
          광고도, 후기도 아닌 학원정보공시 공식 데이터 — 수강료, 정원, 강사
          수를 있는 그대로 보여 드려요.
        </p>
      </section>

      <section className={styles.searchCard} aria-label="우리 동네 모임 가입">
        <h2 className={styles.sectionTitle}>
          <span aria-hidden="true">👋</span> 우리 동네 모임 가입하기
        </h2>
        <JoinGroupPanel />
      </section>

      <section className={styles.searchCard} aria-label="지역으로 학원 찾기">
        <h2 className={styles.sectionTitle}>
          <span aria-hidden="true">📍</span> 우리 동네 학원 찾기
        </h2>
        <RegionSelector />
      </section>

      <section className={styles.features} aria-label="서비스 소개">
        <HomeCarousel />
      </section>
    </div>
  );
}
