import AcademyDetail from "@/components/AcademyDetail";

export default async function AcademyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AcademyDetail id={Number(id)} />;
}
