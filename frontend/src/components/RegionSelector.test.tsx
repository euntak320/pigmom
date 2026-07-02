import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Region } from "@/lib/types";
import RegionSelector from "./RegionSelector";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const REGIONS: Record<string, Region[]> = {
  root: [{ id: 1, name: "서울특별시", level: "sido", parent_id: null }],
  "1": [{ id: 2, name: "강남구", level: "sigungu", parent_id: 1 }],
  "2": [{ id: 3, name: "역삼동", level: "dong", parent_id: 2 }],
};

vi.mock("@/lib/api", () => ({
  fetchRegions: vi.fn((parentId?: number) =>
    Promise.resolve(REGIONS[parentId == null ? "root" : String(parentId)]),
  ),
}));

describe("RegionSelector", () => {
  beforeEach(() => {
    push.mockClear();
  });

  it("cascades 시/도 → 시/군/구 → 동 and navigates to the academy list", async () => {
    const user = userEvent.setup();
    render(<RegionSelector />);

    const sido = await screen.findByLabelText("시/도");
    await screen.findByRole("option", { name: "서울특별시" });
    await user.selectOptions(sido, "1");

    const sigungu = screen.getByLabelText("시/군/구");
    await screen.findByRole("option", { name: "강남구" });
    await user.selectOptions(sigungu, "2");

    const dong = screen.getByLabelText("동 (선택)");
    await screen.findByRole("option", { name: "역삼동" });
    await user.selectOptions(dong, "3");

    await user.click(screen.getByRole("button", { name: "학원 찾기" }));

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(
        `/academies?region_id=3&region_name=${encodeURIComponent("역삼동")}`,
      ),
    );
  });

  it("searches at 시/군/구 level when no 동 is selected", async () => {
    const user = userEvent.setup();
    render(<RegionSelector />);

    const sido = await screen.findByLabelText("시/도");
    await screen.findByRole("option", { name: "서울특별시" });
    await user.selectOptions(sido, "1");

    const sigungu = screen.getByLabelText("시/군/구");
    await screen.findByRole("option", { name: "강남구" });
    await user.selectOptions(sigungu, "2");

    await user.click(screen.getByRole("button", { name: "학원 찾기" }));

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(
        `/academies?region_id=2&region_name=${encodeURIComponent("강남구")}`,
      ),
    );
  });

  it("keeps the search button disabled until a 동 is selected", async () => {
    render(<RegionSelector />);
    const button = await screen.findByRole<HTMLButtonElement>("button", {
      name: "학원 찾기",
    });
    expect(button.disabled).toBe(true);
  });
});
