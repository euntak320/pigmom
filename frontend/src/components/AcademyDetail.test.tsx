import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Academy } from "@/lib/types";
import AcademyDetail from "./AcademyDetail";

const fetchAcademy = vi.fn();
const fetchReviews = vi.fn();
const createReview = vi.fn();

vi.mock("@/lib/api", () => ({
  fetchAcademy: (...args: unknown[]) => fetchAcademy(...args),
  fetchReviews: (...args: unknown[]) => fetchReviews(...args),
  createReview: (...args: unknown[]) => createReview(...args),
}));

function makeAcademy(overrides: Partial<Academy> = {}): Academy {
  return {
    id: 1,
    aca_asnum: "1",
    name: "테스트학원",
    region_id: 1,
    registration_status: "개원",
    field_name: "보습",
    series_name: null,
    course_name: null,
    capacity: 50,
    instructor_count: 5,
    tuition_fee_raw: null,
    tuition_disclosed: false,
    is_dormitory: false,
    road_address: "서울특별시 강남구",
    average_rating: null,
    review_count: 0,
    ...overrides,
  };
}

describe("AcademyDetail", () => {
  beforeEach(() => {
    fetchAcademy.mockReset();
    fetchReviews.mockReset().mockResolvedValue([]);
    createReview.mockReset();
  });

  it("shows '아직 평점 없음' when there are no reviews", async () => {
    fetchAcademy.mockResolvedValue(makeAcademy());
    render(<AcademyDetail id={1} />);

    await screen.findByText("테스트학원");
    expect(screen.getByText("아직 평점 없음")).toBeTruthy();
  });

  it("shows the average rating and review count when reviews exist", async () => {
    fetchAcademy.mockResolvedValue(makeAcademy({ average_rating: 4.5, review_count: 2 }));
    render(<AcademyDetail id={1} />);

    await screen.findByText("테스트학원");
    expect(screen.getByText("⭐ 4.5 (2)")).toBeTruthy();
  });

  it("refreshes the academy and review list after submitting a review", async () => {
    fetchAcademy
      .mockResolvedValueOnce(makeAcademy({ average_rating: null, review_count: 0 }))
      .mockResolvedValueOnce(makeAcademy({ average_rating: 5, review_count: 1 }));
    createReview.mockResolvedValueOnce({ id: 1 });

    const user = userEvent.setup();
    render(<AcademyDetail id={1} />);

    await screen.findByText("아직 평점 없음");

    await user.type(screen.getByLabelText("닉네임"), "역삼동맘");
    await user.type(screen.getByLabelText("리뷰 내용"), "친절해요");
    await user.click(screen.getByRole("button", { name: "리뷰 남기기" }));

    await waitFor(() => expect(fetchAcademy).toHaveBeenCalledTimes(2));
    await screen.findByText("⭐ 5.0 (1)");
  });
});
