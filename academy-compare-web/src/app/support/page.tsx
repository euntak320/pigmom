import type { Metadata } from "next";
import SupportView from "@/components/SupportView";

export const metadata: Metadata = {
  title: "자주 묻는 질문·문의 — 다니GO",
  description:
    "다니GO 이용 중 궁금한 점을 확인하고, 정보 정정 요청이나 문의를 남겨보세요.",
};

export default function SupportPage() {
  return <SupportView />;
}
