import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Region } from "@/lib/types";
import JoinGroupPanel from "./JoinGroupPanel";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const REGIONS: Record<string, Region[]> = {
  root: [{ id: 1, name: "서울특별시", level: "sido", parent_id: null }],
  "1": [{ id: 2, name: "강남구", level: "sigungu", parent_id: 1 }],
  "2": [{ id: 3, name: "역삼동", level: "dong", parent_id: 2 }],
};

const joinGroup = vi.fn();

vi.mock("@/lib/api", () => ({
  fetchRegions: vi.fn((parentId?: number) =>
    Promise.resolve(REGIONS[parentId == null ? "root" : String(parentId)]),
  ),
  joinGroup: (regionId: number) => joinGroup(regionId),
}));

describe("JoinGroupPanel", () => {
  beforeEach(() => {
    push.mockClear();
    joinGroup.mockClear();
  });

  it("keeps the join button disabled until a 동 is selected", async () => {
    render(<JoinGroupPanel />);
    const button = await screen.findByRole<HTMLButtonElement>("button", {
      name: "동네 모임 가입하기",
    });
    expect(button.disabled).toBe(true);
  });

  it("joins the group for the selected dong and navigates to its feed", async () => {
    joinGroup.mockResolvedValueOnce({ id: 10, region_id: 3, name: "역삼동 모임" });
    const user = userEvent.setup();
    render(<JoinGroupPanel />);

    const sido = await screen.findByLabelText("시/도");
    await screen.findByRole("option", { name: "서울특별시" });
    await user.selectOptions(sido, "1");

    const sigungu = screen.getByLabelText("시/군/구");
    await screen.findByRole("option", { name: "강남구" });
    await user.selectOptions(sigungu, "2");

    const dong = screen.getByLabelText("동");
    await screen.findByRole("option", { name: "역삼동" });
    await user.selectOptions(dong, "3");

    await user.click(screen.getByRole("button", { name: "동네 모임 가입하기" }));

    await waitFor(() => expect(joinGroup).toHaveBeenCalledWith(3));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/groups/3"));
  });
});
