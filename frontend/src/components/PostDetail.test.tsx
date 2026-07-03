import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PostDetail from "./PostDetail";

const push = vi.fn();
const fetchPost = vi.fn();
const fetchMe = vi.fn();
const deletePost = vi.fn();
const fetchComments = vi.fn();
const createComment = vi.fn();
const deleteComment = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

vi.mock("@/lib/api", () => ({
  fetchPost: (...args: unknown[]) => fetchPost(...args),
  fetchMe: (...args: unknown[]) => fetchMe(...args),
  deletePost: (...args: unknown[]) => deletePost(...args),
  fetchComments: (...args: unknown[]) => fetchComments(...args),
  createComment: (...args: unknown[]) => createComment(...args),
  deleteComment: (...args: unknown[]) => deleteComment(...args),
}));

function makePost(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    author_id: 100,
    group_id: 5,
    academy_id: null,
    title: "영어학원 정보",
    body: "공유합니다",
    created_at: "2026-07-01T00:00:00Z",
    updated_at: "2026-07-01T00:00:00Z",
    ...overrides,
  };
}

describe("PostDetail", () => {
  beforeEach(() => {
    push.mockClear();
    fetchPost.mockReset();
    fetchMe.mockReset();
    deletePost.mockReset();
    fetchComments.mockReset().mockResolvedValue([]);
  });

  it("renders the post title and body", async () => {
    fetchPost.mockResolvedValueOnce(makePost());
    fetchMe.mockRejectedValueOnce(new Error("401"));
    render(<PostDetail id={1} />);

    await screen.findByText("영어학원 정보");
    expect(screen.getByText("공유합니다")).toBeTruthy();
  });

  it("does not show a delete button for a non-author", async () => {
    fetchPost.mockResolvedValueOnce(makePost({ author_id: 100 }));
    fetchMe.mockResolvedValueOnce({ id: 999, nickname: "다른사람", email: null, profile_image_url: null, home_region_id: null });
    render(<PostDetail id={1} />);

    await screen.findByText("영어학원 정보");
    expect(screen.queryByRole("button", { name: "삭제" })).toBeNull();
  });

  it("shows a delete button for the author and deletes on confirm", async () => {
    fetchPost.mockResolvedValueOnce(makePost({ author_id: 100 }));
    fetchMe.mockResolvedValueOnce({ id: 100, nickname: "글쓴이", email: null, profile_image_url: null, home_region_id: null });
    deletePost.mockResolvedValueOnce({ status: "ok" });
    vi.spyOn(window, "confirm").mockReturnValue(true);

    const user = userEvent.setup();
    render(<PostDetail id={1} />);

    await screen.findByText("영어학원 정보");
    await user.click(screen.getByRole("button", { name: "삭제" }));

    await waitFor(() => expect(deletePost).toHaveBeenCalledWith(1));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });

  it("shows an error message when the post cannot be found", async () => {
    fetchPost.mockRejectedValueOnce(new Error("404"));
    fetchMe.mockRejectedValueOnce(new Error("401"));
    render(<PostDetail id={999} />);

    await screen.findByRole("alert");
  });
});
