import type { Metadata } from "next";
import { Suspense } from "react";
import StatsPageInner from "./StatsPageInner";

export const metadata: Metadata = {
  title: "수강료 시세 — 다니GO",
  description:
    "학원정보공시(NEIS) 데이터를 기반으로 지역·분야별 학원 수강료 시세를 확인하세요.",
};

export default function StatsPage() {
  return (
    <Suspense fallback={null}>
      <StatsPageInner />
    </Suspense>
  );
}
