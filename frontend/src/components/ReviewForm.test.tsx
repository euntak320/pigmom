import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ReviewForm from "./ReviewForm";

const createReview = vi.fn();

vi.mock("@/lib/api", () => ({
  createReview: (...args: unknown[]) => createReview(...args),
}));

describe("ReviewForm", () => {
  beforeEach(() => {
    createReview.mockClear();
  });

  it("keeps submit disabled until nickname and body are filled", async () => {
    render(<ReviewForm academyId={1} onCreated={() => {}} />);
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "리뷰 남기기" });
    expect(button.disabled).toBe(true);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("닉네임"), "역삼동맘");
    expect(button.disabled).toBe(true);

    await user.type(screen.getByLabelText("리뷰 내용"), "친절해요");
    expect(button.disabled).toBe(false);
  });

  it("submits nickname, rating and body, then resets the form", async () => {
    createReview.mockResolvedValueOnce({ id: 1 });
    const onCreated = vi.fn();
    const user = userEvent.setup();
    render(<ReviewForm academyId={46092} onCreated={onCreated} />);

    await user.type(screen.getByLabelText("닉네임"), "역삼동맘");
    await user.selectOptions(screen.getByLabelText("평점"), "4.5");
    await user.type(screen.getByLabelText("리뷰 내용"), "친절해요");
    await user.click(screen.getByRole("button", { name: "리뷰 남기기" }));

    await waitFor(() =>
      expect(createReview).toHaveBeenCalledWith(46092, {
        authorName: "역삼동맘",
        rating: 4.5,
        body: "친절해요",
      }),
    );
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    await waitFor(() =>
      expect((screen.getByLabelText("닉네임") as HTMLInputElement).value).toBe(""),
    );
  });

  it("shows an error message when submission fails", async () => {
    createReview.mockRejectedValueOnce(new Error("500"));
    const user = userEvent.setup();
    render(<ReviewForm academyId={1} onCreated={() => {}} />);

    await user.type(screen.getByLabelText("닉네임"), "역삼동맘");
    await user.type(screen.getByLabelText("리뷰 내용"), "친절해요");
    await user.click(screen.getByRole("button", { name: "리뷰 남기기" }));

    await screen.findByRole("alert");
  });
});
