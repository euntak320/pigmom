"use client";

import { useSearchParams } from "next/navigation";
import PostDetailView from "@/components/PostDetailView";

export default function PostPageInner() {
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id");
  const id = idParam ? Number(idParam) : NaN;

  return <PostDetailView id={id} />;
}
