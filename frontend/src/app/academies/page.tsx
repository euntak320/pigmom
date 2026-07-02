import AcademyList from "@/components/AcademyList";

export default async function AcademiesPage({
  searchParams,
}: {
  searchParams: Promise<{ region_id?: string; region_name?: string }>;
}) {
  const { region_id, region_name } = await searchParams;
  const regionId = region_id ? Number(region_id) : undefined;
  return (
    <AcademyList
      regionId={Number.isInteger(regionId) ? regionId : undefined}
      regionName={region_name}
    />
  );
}
