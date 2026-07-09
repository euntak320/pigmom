import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Academy } from "@/lib/types";
import AcademyCard from "./AcademyCard";

function makeAcademy(overrides: Partial<Academy> = {}): Academy {
  return {
    id: 1,
    aca_asnum: "1",
    name: "테스트학원",
    region_id: 49,
    registration_status: "개원",
    field_name: "입시.검정 및 보습",
    series_name: null,
    course_name: null,
    capacity: 24,
    instructor_count: null,
    tuition_fee_raw: "문법 영어:268000",
    tuition_disclosed: true,
    is_dormitory: false,
    road_address: "서울특별시 강남구",
    average_rating: null,
    review_count: 0,
    ...overrides,
  };
}

describe("AcademyCard", () => {
  it("shows '비교담기' and calls onToggleCompare when clicked", async () => {
    const onToggleCompare = vi.fn();
    const user = userEvent.setup();
    render(
      <ul>
        <AcademyCard
          academy={makeAcademy()}
          selected={false}
          onToggleCompare={onToggleCompare}
        />
      </ul>,
    );

    const button = screen.getByRole("button", { name: /비교담기/ });
    await user.click(button);
    expect(onToggleCompare).toHaveBeenCalledOnce();
  });

  it("shows '담김' state when selected", () => {
    render(
      <ul>
        <AcademyCard academy={makeAcademy()} selected onToggleCompare={() => {}} />
      </ul>,
    );
    expect(screen.getByRole("button", { name: /담김/ })).toBeTruthy();
  });

  it("disables the button once the max compare count is reached and not selected", () => {
    render(
      <ul>
        <AcademyCard
          academy={makeAcademy()}
          selected={false}
          onToggleCompare={() => {}}
          compareDisabled
        />
      </ul>,
    );
    expect(screen.getByRole<HTMLButtonElement>("button", { name: /비교담기/ }).disabled).toBe(
      true,
    );
  });

  it("shows a short tuition amount derived from the disclosed fee", () => {
    render(
      <ul>
        <AcademyCard academy={makeAcademy()} selected={false} onToggleCompare={() => {}} />
      </ul>,
    );
    expect(screen.getByText("27만~")).toBeTruthy();
  });
});
