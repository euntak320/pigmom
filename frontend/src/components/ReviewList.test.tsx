import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ReviewList from "./ReviewList";

const fetchReviews = vi.fn();

vi.mock("@/lib/api", () => ({
  fetchReviews: (...args: unknown[]) => fetchReviews(...args),
}));

describe("ReviewList", () => {
  it("shows a hint when there are no reviews", async () => {
    fetchReviews.mockResolvedValueOnce([]);
    render(<ReviewList academyId={1} refreshKey={0} />);
    await screen.findByText("아직 리뷰가 없습니다. 첫 리뷰를 남겨보세요.");
  });

  it("renders review author, rating and body", async () => {
    fetchReviews.mockResolvedValueOnce([
      {
        id: 1,
        academy_id: 1,
        author_name: "역삼동맘",
        rating: 4.5,
        body: "친절해요",
        created_at: "2026-07-02T00:00:00Z",
      },
    ]);
    render(<ReviewList academyId={1} refreshKey={0} />);

    await screen.findByText("역삼동맘");
    expect(screen.getByText("⭐ 4.5")).toBeTruthy();
    expect(screen.getByText("친절해요")).toBeTruthy();
  });

  it("shows an error message when the fetch fails", async () => {
    fetchReviews.mockRejectedValueOnce(new Error("500"));
    render(<ReviewList academyId={1} refreshKey={0} />);
    await screen.findByRole("alert");
  });
});
