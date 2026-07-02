"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import styles from "./HomeCarousel.module.css";

const FEATURES = [
  {
    icon: "🧾",
    title: "믿을 수 있는 공시 데이터",
    body: "학원정보공시(NEIS)에 공시된 수강료·정원·강사 수 등 객관적인 수치만 보여 드려요. 추천이나 평점 같은 주관적 정보는 없어요.",
  },
  {
    icon: "🏠",
    title: "우리 동네에서 찾기",
    body: "시/도 → 시/군/구 → 동까지, 아이가 다니기 좋은 가까운 초등·중등 학원을 찾아볼 수 있어요.",
  },
  {
    icon: "⚖️",
    title: "한눈에 나란히 비교",
    body: "마음에 둔 학원을 최대 3곳까지 담아 정원, 강사 수, 수강료 공시 내용을 한 화면에서 비교해 보세요.",
  },
];

export default function HomeCarousel() {
  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      slidesPerView={1}
      spaceBetween={16}
      pagination={{ clickable: true }}
      autoplay={{ delay: 4000, disableOnInteraction: true }}
      breakpoints={{
        768: { slidesPerView: 2, spaceBetween: 20 },
        1024: { slidesPerView: 3, spaceBetween: 24 },
      }}
      className={styles.swiper}
    >
      {FEATURES.map((f) => (
        <SwiperSlide key={f.title}>
          <div className={styles.card}>
            <span className={styles.cardIcon} aria-hidden="true">
              {f.icon}
            </span>
            <h3 className={styles.cardTitle}>{f.title}</h3>
            <p className={styles.cardBody}>{f.body}</p>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
