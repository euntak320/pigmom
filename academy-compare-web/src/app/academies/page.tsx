"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AcademyFind from "@/components/AcademyFind";

function AcademiesPageInner() {
  const searchParams = useSearchParams();
  const regionIdParam = searchParams.get("region_id");
  const regionId = regionIdParam ? Number(regionIdParam) : undefined;

  return (
    <AcademyFind
      regionId={Number.isInteger(regionId) ? regionId : undefined}
      regionName={searchParams.get("region_name") ?? undefined}
      initialFieldNames={searchParams.getAll("field_name")}
      initialQuery={searchParams.get("q") ?? undefined}
    />
  );
}

export default function AcademiesPage() {
  return (
    <Suspense fallback={null}>
      <AcademiesPageInner />
    </Suspense>
  );
}
