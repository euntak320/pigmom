"use client";

import { useRouter } from "next/navigation";
import RegionPicker from "./RegionPicker";
import styles from "./HomeHero.module.css";

export default function HomeHero() {
  const router = useRouter();

  const onSearch = (regionId: number, regionName: string) => {
    const params = new URLSearchParams({ region_id: String(regionId) });
    if (regionName) params.set("region_name", regionName);
    router.push(`/academies?${params.toString()}`);
  };

  return (
    <section className={styles.hero}>
      <div className={`container ${styles.heroInner}`}>
        <h1 className={styles.title}>
          우리 아이에게 맞는
          <br />
          <em className={styles.titleAccent}>학원</em>, 비교하고 결정하세요
        </h1>
        <p className={styles.subtitle}>
          수강료·정원·강사 수까지 — 학원정보공시 데이터를 한 곳에서 비교하는 가장 쉬운 방법.
        </p>
        <div className={styles.searchWrap}>
          <RegionPicker onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
}
