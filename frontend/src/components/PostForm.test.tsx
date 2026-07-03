import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PostForm from "./PostForm";

const push = vi.fn();
const createPost = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

vi.mock("@/lib/api", () => ({
  createPost: (...args: unknown[]) => createPost(...args),
}));

describe("PostForm", () => {
  beforeEach(() => {
    push.mockClear();
    createPost.mockClear();
  });

  it("keeps the submit button disabled until title and body are filled", async () => {
    render(<PostForm groupId={5} />);
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "등록하기" });
    expect(button.disabled).toBe(true);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("제목"), "제목입니다");
    expect(button.disabled).toBe(true);

    await user.type(screen.getByLabelText("내용"), "본문입니다");
    expect(button.disabled).toBe(false);
  });

  it("submits the post and navigates to its detail page", async () => {
    createPost.mockResolvedValueOnce({ id: 42 });
    const user = userEvent.setup();
    render(<PostForm groupId={5} />);

    await user.type(screen.getByLabelText("제목"), "영어학원 정보");
    await user.type(screen.getByLabelText("내용"), "공유합니다");
    await user.click(screen.getByRole("button", { name: "등록하기" }));

    await waitFor(() =>
      expect(createPost).toHaveBeenCalledWith({
        groupId: 5,
        title: "영어학원 정보",
        body: "공유합니다",
        academyId: undefined,
      }),
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith("/posts/42"));
  });

  it("shows an error message when submission fails", async () => {
    createPost.mockRejectedValueOnce(new Error("500"));
    const user = userEvent.setup();
    render(<PostForm groupId={5} />);

    await user.type(screen.getByLabelText("제목"), "제목");
    await user.type(screen.getByLabelText("내용"), "본문");
    await user.click(screen.getByRole("button", { name: "등록하기" }));

    await screen.findByRole("alert");
  });
});
