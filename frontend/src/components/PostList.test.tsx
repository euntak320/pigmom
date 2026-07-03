import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Post } from "@/lib/types";
import PostList from "./PostList";

const fetchPosts = vi.fn();

vi.mock("@/lib/api", () => ({
  fetchPosts: (...args: unknown[]) => fetchPosts(...args),
}));

function makePost(overrides: Partial<Post>): Post {
  return {
    id: 1,
    author_id: 1,
    group_id: 5,
    academy_id: null,
    title: "제목",
    body: "본문",
    created_at: "2026-07-01T00:00:00Z",
    updated_at: "2026-07-01T00:00:00Z",
    ...overrides,
  };
}

describe("PostList", () => {
  it("shows an empty-state hint when there are no posts", async () => {
    fetchPosts.mockResolvedValueOnce({ total: 0, items: [] });
    render(<PostList groupId={5} />);

    await screen.findByText("아직 게시글이 없습니다. 첫 글을 남겨보세요.");
    expect(fetchPosts).toHaveBeenCalledWith({ groupId: 5, limit: 20, offset: 0 });
  });

  it("renders post cards for the given group", async () => {
    fetchPosts.mockResolvedValueOnce({
      total: 2,
      items: [
        makePost({ id: 1, title: "영어학원 정보" }),
        makePost({ id: 2, title: "수학과외 추천" }),
      ],
    });
    render(<PostList groupId={5} />);

    await screen.findByText("영어학원 정보");
    expect(screen.getByText("수학과외 추천")).toBeTruthy();
  });

  it("shows an error message when the fetch fails", async () => {
    fetchPosts.mockRejectedValueOnce(new Error("500"));
    render(<PostList groupId={5} />);

    await screen.findByRole("alert");
  });
});
