"use client";

import { useSearchParams } from "next/navigation";
import TuitionStatsView from "@/components/TuitionStatsView";

export default function StatsPageInner() {
  const searchParams = useSearchParams();
  const regionIdParam = searchParams.get("region_id");
  const regionId = regionIdParam ? Number(regionIdParam) : undefined;

  return (
    <TuitionStatsView
      initialRegionId={Number.isInteger(regionId) ? regionId : undefined}
      initialRegionName={searchParams.get("region_name") ?? undefined}
    />
  );
}
