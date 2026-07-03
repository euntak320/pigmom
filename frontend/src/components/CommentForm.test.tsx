import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CommentForm from "./CommentForm";

const createComment = vi.fn();

vi.mock("@/lib/api", () => ({
  createComment: (...args: unknown[]) => createComment(...args),
}));

describe("CommentForm", () => {
  beforeEach(() => {
    createComment.mockClear();
  });

  it("disables submit until there is text", () => {
    render(<CommentForm postId={1} onCreated={() => {}} />);
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "댓글 등록" });
    expect(button.disabled).toBe(true);
  });

  it("submits the comment and clears the textarea", async () => {
    createComment.mockResolvedValueOnce({ id: 1 });
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<CommentForm postId={7} onCreated={onCreated} />);

    const textarea = screen.getByPlaceholderText("댓글을 남겨보세요") as HTMLTextAreaElement;
    await user.type(textarea, "감사합니다");
    await user.click(screen.getByRole("button", { name: "댓글 등록" }));

    await waitFor(() => expect(createComment).toHaveBeenCalledWith(7, "감사합니다"));
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    await waitFor(() => expect(textarea.value).toBe(""));
  });

  it("shows an error message when submission fails", async () => {
    createComment.mockRejectedValueOnce(new Error("500"));
    const user = userEvent.setup();
    render(<CommentForm postId={7} onCreated={() => {}} />);

    await user.type(screen.getByPlaceholderText("댓글을 남겨보세요"), "댓글");
    await user.click(screen.getByRole("button", { name: "댓글 등록" }));

    await screen.findByRole("alert");
  });
});
