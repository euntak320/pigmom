"use client";

import { useSearchParams } from "next/navigation";
import CommunityView, { DEFAULT_REGION } from "@/components/CommunityView";

export default function CommunityPageInner() {
  const searchParams = useSearchParams();
  const regionIdParam = searchParams.get("region_id");
  const regionId = regionIdParam ? Number(regionIdParam) : undefined;
  const hasRegionParam = Number.isInteger(regionId);

  return (
    <CommunityView
      regionId={hasRegionParam ? regionId : DEFAULT_REGION.sigunguId}
      regionName={
        hasRegionParam ? (searchParams.get("region_name") ?? undefined) : DEFAULT_REGION.name
      }
      isDefaultRegion={!hasRegionParam}
    />
  );
}
