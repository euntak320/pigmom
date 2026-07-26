"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AcademyDetail from "@/components/AcademyDetail";

function AcademyPageInner() {
  const searchParams = useSearchParams();
  const id = Number(searchParams.get("id"));
  return <AcademyDetail id={id} />;
}

export default function AcademyPage() {
  return (
    <Suspense fallback={null}>
      <AcademyPageInner />
    </Suspense>
  );
}
