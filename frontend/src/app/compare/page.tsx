import CompareView from "@/components/CompareView";
import { parseCompareIds } from "@/lib/compare";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const { ids } = await searchParams;
  return <CompareView ids={parseCompareIds(ids)} />;
}
