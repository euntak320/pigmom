import type { Metadata } from "next";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "공지사항 — 다니GO",
};

interface Notice {
  id: string;
  date: string;
  title: string;
  body: string;
}

const NOTICES: Notice[] = [
  {
    id: "welcome",
    date: "2026.07.09",
    title: "다니GO 서비스를 시작합니다",
    body: "학원정보공시(NEIS) 데이터를 기반으로 학원의 수강료·정원·강사 수 같은 정량 정보를 한 곳에서 비교할 수 있는 다니GO를 오픈했습니다. 학원 찾기, 상세 정보, 최대 4곳 비교 기능을 이용해 보세요.",
  },
  {
    id: "data-source",
    date: "2026.07.09",
    title: "학원 정보의 출처를 안내드립니다",
    body: "다니GO에 등록된 학원 목록과 수강료·정원·강사 수 등 정량 정보는 모두 학원정보공시(NEIS)에 공시된 자료를 기반으로 합니다. 다니GO가 임의로 순위를 매기거나 특정 학원을 추천하지 않으며, 검색·비교 시에도 공시된 수치만 정렬 기준으로 사용합니다.",
  },
  {
    id: "reviews",
    date: "2026.07.09",
    title: "수강생 후기 기능 안내",
    body: "학원 상세 페이지에서 닉네임만으로 누구나 후기를 남길 수 있습니다. 후기와 평점은 이용자가 직접 작성한 의견이며, 학원정보공시 공식 데이터와는 별개로 표시 전용으로만 제공됩니다.",
  },
];

export default function NoticesPage() {
  return (
    <div className={`container ${styles.wrap}`}>
      <h1 className={styles.title}>공지사항</h1>
      <ul className={styles.list}>
        {NOTICES.map((notice) => (
          <li key={notice.id} className={styles.item}>
            <div className={styles.itemHead}>
              <h2 className={styles.itemTitle}>{notice.title}</h2>
              <span className={styles.itemDate}>{notice.date}</span>
            </div>
            <p className={styles.itemBody}>{notice.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
