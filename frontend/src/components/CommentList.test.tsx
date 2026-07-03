import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CommentList from "./CommentList";

const fetchComments = vi.fn();
const deleteComment = vi.fn();

vi.mock("@/lib/api", () => ({
  fetchComments: (...args: unknown[]) => fetchComments(...args),
  deleteComment: (...args: unknown[]) => deleteComment(...args),
}));

describe("CommentList", () => {
  it("shows a hint when there are no comments", async () => {
    fetchComments.mockResolvedValueOnce([]);
    render(<CommentList postId={1} currentUserId={null} refreshKey={0} />);
    await screen.findByText("아직 댓글이 없습니다.");
  });

  it("shows a delete button only for the current user's own comment", async () => {
    fetchComments.mockResolvedValueOnce([
      { id: 1, post_id: 1, author_id: 10, body: "내 댓글", created_at: "2026-07-01T00:00:00Z" },
      { id: 2, post_id: 1, author_id: 20, body: "남의 댓글", created_at: "2026-07-01T00:00:00Z" },
    ]);
    render(<CommentList postId={1} currentUserId={10} refreshKey={0} />);

    await screen.findByText("내 댓글");
    expect(screen.getAllByRole("button", { name: "삭제" })).toHaveLength(1);
  });

  it("removes a comment from the list after deleting it", async () => {
    fetchComments.mockResolvedValueOnce([
      { id: 1, post_id: 1, author_id: 10, body: "내 댓글", created_at: "2026-07-01T00:00:00Z" },
    ]);
    deleteComment.mockResolvedValueOnce({ status: "ok" });
    const user = userEvent.setup();
    render(<CommentList postId={1} currentUserId={10} refreshKey={0} />);

    await screen.findByText("내 댓글");
    await user.click(screen.getByRole("button", { name: "삭제" }));

    await waitFor(() => expect(deleteComment).toHaveBeenCalledWith(1));
    await waitFor(() => expect(screen.queryByText("내 댓글")).toBeNull());
  });
});
