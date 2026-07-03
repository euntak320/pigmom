import PostForm from "@/components/PostForm";
import styles from "./page.module.css";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ group_id?: string }>;
}) {
  const { group_id } = await searchParams;
  const groupId = group_id ? Number(group_id) : NaN;

  if (!Number.isInteger(groupId)) {
    return (
      <div className="container">
        <p className={styles.hint}>글을 쓰려면 먼저 동네 모임에 가입해 주세요.</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className={styles.title}>글쓰기</h1>
      <PostForm groupId={groupId} />
    </div>
  );
}
