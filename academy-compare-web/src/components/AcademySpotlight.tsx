"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { fetchAcademies } from "@/lib/api";
import { categoryDisplayName } from "@/lib/categoryLabels";
import { formatTuitionShort } from "@/lib/tuition";
import type { Academy } from "@/lib/types";
import { StarIcon } from "./icons";
import styles from "./AcademySpotlight.module.css";

const SPOTLIGHT_COUNT = 5;
const COUNT_UP_MS = 1200;

function useCountUp(target: number | null) {
  const [value, setValue] = useState(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (target == null) return;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / COUNT_UP_MS);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame.current = requestAnimationFrame(tick);
      }
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current != null) cancelAnimationFrame(frame.current);
    };
  }, [target]);

  return value;
}

export default function AcademySpotlight() {
  const [academies, setAcademies] = useState<Academy[] | null>(null);
  const [totalAcademies, setTotalAcademies] = useState<number | null>(null);
  const displayedTotal = useCountUp(totalAcademies);

  useEffect(() => {
    // 정량 수치(정원) 기준 정렬 — 추천/평가 점수화 없이 상위 학원을 노출한다.
    fetchAcademies({ sortBy: "capacity", limit: SPOTLIGHT_COUNT })
      .then(({ items }) => setAcademies(items))
      .catch(() => setAcademies([]));
    fetchAcademies({ limit: 1 })
      .then(({ total }) => setTotalAcademies(total))
      .catch(() => setTotalAcademies(null));
  }, []);

  if (academies != null && academies.length === 0) {
    return null;
  }

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.head}>
          <div>
            <h2>학원 둘러보기</h2>
            <span className={styles.sub}>학원정보공시에 등록된 학원들을 만나보세요</span>
          </div>
          {totalAcademies != null && (
            <div className={styles.stat}>
              <span>공시 등록 학원</span>
              <b>{displayedTotal.toLocaleString("ko-KR")}+</b>
            </div>
          )}
        </div>

        {!academies ? (
          <p className={styles.hint}>불러오는 중…</p>
        ) : (
          <Swiper
            modules={[Autoplay, Pagination]}
            slidesPerView={1.15}
            spaceBetween={16}
            pagination={{ clickable: true }}
            autoplay={{ delay: 4000, disableOnInteraction: true }}
            breakpoints={{
              640: { slidesPerView: 1.6, spaceBetween: 18 },
              1024: { slidesPerView: 3.5, spaceBetween: 20 },
            }}
            className={styles.swiper}
          >
            {academies.map((a) => {
              const fee = formatTuitionShort(a.tuition_fee_raw);
              return (
                <SwiperSlide key={a.id}>
                  <Link href={`/academy?id=${a.id}`} className={styles.card}>
                    <div className={styles.thumb}>학원 사진</div>
                    <div className={styles.body}>
                      {a.field_name && (
                        <span className={styles.tag}>{categoryDisplayName(a.field_name)}</span>
                      )}
                      <div className={styles.name}>{a.name}</div>
                      <div className={styles.meta}>
                        {a.average_rating != null ? (
                          <span className={styles.rate}>
                            <StarIcon size={13} />
                            {a.average_rating.toFixed(1)}
                          </span>
                        ) : (
                          <span className={styles.noRate}>후기 없음</span>
                        )}
                        {a.road_address && (
                          <span className={styles.addr}>{a.road_address}</span>
                        )}
                      </div>
                      <div className={styles.fee}>
                        {fee ? (
                          <>
                            수강료<b>{fee}~</b>
                          </>
                        ) : (
                          <span className={styles.feeUnknown}>
                            {a.tuition_disclosed ? "수강료 공개" : "수강료 비공개"}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
              );
            })}
          </Swiper>
        )}
      </div>
    </section>
  );
}
