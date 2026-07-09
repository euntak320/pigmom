import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Academy } from "@/lib/types";
import CompareView from "./CompareView";

const fetchAcademiesByIds = vi.fn();

vi.mock("@/lib/api", () => ({
  fetchAcademiesByIds: (...args: unknown[]) => fetchAcademiesByIds(...args),
}));

function makeAcademy(overrides: Partial<Academy>): Academy {
  return {
    id: 1,
    aca_asnum: "1",
    name: "학원A",
    region_id: 49,
    registration_status: "개원",
    field_name: "입시.검정 및 보습",
    series_name: null,
    course_name: null,
    capacity: 24,
    instructor_count: 3,
    tuition_fee_raw: "문법 영어:268000",
    tuition_disclosed: true,
    is_dormitory: false,
    road_address: "서울특별시 강남구",
    average_rating: 4.5,
    review_count: 10,
    ...overrides,
  };
}

describe("CompareView", () => {
  it("prompts to pick at least 2 academies when fewer are selected", () => {
    render(<CompareView ids={[1]} />);
    expect(screen.getByText(/2곳 이상 선택해 주세요/)).toBeTruthy();
  });

  it("renders each academy's real quantitative fields without subjective winner badges", async () => {
    fetchAcademiesByIds.mockResolvedValueOnce([
      makeAcademy({ id: 1, name: "학원A", capacity: 24 }),
      makeAcademy({ id: 2, name: "학원B", capacity: 40 }),
    ]);
    render(<CompareView ids={[1, 2]} />);

    await screen.findByText("학원A");
    expect(screen.getByText("학원B")).toBeTruthy();

    // 학원정보공시 정량 수치만 노출 — "추천"/"최저" 같은 주관적 배지는 없어야 한다
    expect(screen.queryByText("추천")).toBeNull();
    expect(screen.queryByText("최저")).toBeNull();
  });
});
