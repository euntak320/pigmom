import type { Metadata } from "next";
import { Suspense } from "react";
import PostPageInner from "./PostPageInner";

export const metadata: Metadata = {
  title: "커뮤니티 글 — 다니GO",
};

export default function CommunityPostPage() {
  return (
    <Suspense fallback={null}>
      <PostPageInner />
    </Suspense>
  );
}
