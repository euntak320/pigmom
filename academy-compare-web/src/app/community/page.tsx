import type { Metadata } from "next";
import { Suspense } from "react";
import CommunityPageInner from "./CommunityPageInner";

export const metadata: Metadata = {
  title: "동네 커뮤니티 — 다니GO",
  description:
    "우리 동네 학부모들과 학원 정보를 나누는 지역 게시판입니다.",
};

export default function CommunityPage() {
  return (
    <Suspense fallback={null}>
      <CommunityPageInner />
    </Suspense>
  );
}
