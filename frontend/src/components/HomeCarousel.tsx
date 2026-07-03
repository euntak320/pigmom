"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import styles from "./HomeCarousel.module.css";

const FEATURES = [
  {
    icon: "👋",
    title: "우리 동네 모임 가입",
    body: "동(洞) 단위로 모인 동네 엄마들과 함께, 승인 절차 없이 바로 모임에 가입할 수 있어요.",
  },
  {
    icon: "💬",
    title: "학원·과외 정보 공유",
    body: "동네에서만 알 수 있는 학원·과외 정보를 게시글과 댓글로 자유롭게 나눠 보세요.",
  },
  {
    icon: "🧾",
    title: "공시 데이터 비교도 그대로",
    body: "학원정보공시(NEIS) 기반 수강료·정원·강사 수 비교 기능도 계속 이용할 수 있어요.",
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
