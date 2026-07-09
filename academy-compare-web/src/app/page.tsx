import Link from "next/link";
import HomeHero from "@/components/HomeHero";
import CategoryGrid from "@/components/CategoryGrid";
import AcademySpotlight from "@/components/AcademySpotlight";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <section className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2>카테고리로 둘러보기</h2>
            <span className={styles.sectionSub}>학원정보공시 등록 계열 기준</span>
          </div>
          <CategoryGrid />
        </div>
      </section>

      <AcademySpotlight />

      <section className={styles.section} style={{ paddingTop: 0 }}>
        <div className="container">
          <div className={styles.promo}>
            <div className={styles.promoBlob} aria-hidden="true" />
            <div>
              <h3>학원 최대 4곳까지 한눈에 비교해보세요</h3>
              <p>수강료·정원·강사 수 같은 공시 수치를 나란히 놓고 비교할 수 있어요</p>
            </div>
            <Link href="/academies" className={styles.promoGo}>
              학원 찾으러 가기
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
