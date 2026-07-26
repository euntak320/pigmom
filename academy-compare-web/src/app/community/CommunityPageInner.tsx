"use client";

import { useSearchParams } from "next/navigation";
import CommunityView from "@/components/CommunityView";

export default function CommunityPageInner() {
  const searchParams = useSearchParams();
  const regionIdParam = searchParams.get("region_id");
  const regionId = regionIdParam ? Number(regionIdParam) : undefined;

  return (
    <CommunityView
      regionId={Number.isInteger(regionId) ? regionId : undefined}
      regionName={searchParams.get("region_name") ?? undefined}
    />
  );
}
