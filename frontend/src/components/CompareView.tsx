"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAcademiesByIds } from "@/lib/api";
import { formatTuitionFeeRaw } from "@/lib/tuition";
import type { Academy } from "@/lib/types";
import CompareChart from "./CompareChart";
import styles from "./CompareView.module.css";

export default function CompareView({ ids }: { ids: number[] }) {
  const [academies, setAcademies] = useState<Academy[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (ids.length < 2) return;
    fetchAcademiesByIds(ids)
      .then(setAcademies)
      .catch(() => setError(true));
    // ids는 URL에서 파싱된 배열이라 내용 기준으로만 다시 불러온다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(",")]);

  if (ids.length < 2) {
    return (
      <div className="container">
        <p className={styles.hint}>
          비교할 학원을 2곳 이상 선택해 주세요.{" "}
          <Link href="/academies" className={styles.link}>
            학원 찾기로 이동
          </Link>
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <p className={styles.error} role="alert">
          비교 정보를 불러오지 못했습니다.
        </p>
      </div>
    );
  }

  if (!academies) {
    return (
      <div className="container">
        <p className={styles.hint}>불러오는 중…</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className={styles.pageTitle}>학원 비교</h1>

      <section className={styles.chartSection} aria-label="정량 수치 차트">
        <CompareChart academies={academies} />
      </section>

      <section className={styles.tableWrap} aria-label="항목별 비교표">
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">항목</th>
              {academies.map((a) => (
                <th scope="col" key={a.id}>
                  <Link href={`/academies/${a.id}`} className={styles.link}>
                    {a.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">분야</th>
              {academies.map((a) => (
                <td key={a.id}>{a.field_name ?? "—"}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">정원</th>
              {academies.map((a) => (
                <td key={a.id}>
                  {a.capacity != null ? `${a.capacity}명` : "—"}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">강사 수</th>
              {academies.map((a) => (
                <td key={a.id}>
                  {a.instructor_count != null
                    ? `${a.instructor_count}명`
                    : "—"}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">교습 과정</th>
              {academies.map((a) => (
                <td key={a.id}>{a.course_name ?? "—"}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">수강료 공시</th>
              {academies.map((a) => (
                <td key={a.id} className={styles.tuitionCell}>
                  {a.tuition_disclosed && a.tuition_fee_raw
                    ? formatTuitionFeeRaw(a.tuition_fee_raw)
                    : "비공개"}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">주소</th>
              {academies.map((a) => (
                <td key={a.id}>{a.road_address ?? "—"}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
