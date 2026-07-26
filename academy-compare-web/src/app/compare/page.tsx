"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CompareView from "@/components/CompareView";
import { parseCompareIds } from "@/lib/compare";

function ComparePageInner() {
  const searchParams = useSearchParams();
  return <CompareView ids={parseCompareIds(searchParams.get("ids"))} />;
}

export default function ComparePage() {
  return (
    <Suspense fallback={null}>
      <ComparePageInner />
    </Suspense>
  );
}
