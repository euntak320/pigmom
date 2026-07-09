import AcademyFind from "@/components/AcademyFind";

export default async function AcademiesPage({
  searchParams,
}: {
  searchParams: Promise<{ region_id?: string; region_name?: string; field_name?: string }>;
}) {
  const { region_id, region_name, field_name } = await searchParams;
  const regionId = region_id ? Number(region_id) : undefined;
  return (
    <AcademyFind
      regionId={Number.isInteger(regionId) ? regionId : undefined}
      regionName={region_name}
      initialFieldName={field_name}
    />
  );
}
