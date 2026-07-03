import Link from "next/link";
import type { Post } from "@/lib/types";
import styles from "./PostCard.module.css";

export default function PostCard({ post }: { post: Post }) {
  const preview = post.body.length > 80 ? `${post.body.slice(0, 80)}…` : post.body;
  const date = new Date(post.created_at).toLocaleDateString("ko-KR");

  return (
    <li className={styles.card}>
      <Link href={`/posts/${post.id}`} className={styles.title}>
        {post.title}
      </Link>
      <p className={styles.preview}>{preview}</p>
      <span className={styles.date}>{date}</span>
    </li>
  );
}
