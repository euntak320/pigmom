import GroupFeed from "@/components/GroupFeed";

export default async function GroupFeedPage({
  params,
}: {
  params: Promise<{ regionId: string }>;
}) {
  const { regionId } = await params;
  return <GroupFeed regionId={Number(regionId)} />;
}
