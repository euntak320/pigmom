import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UserMenu from "./UserMenu";

const { fetchMe, logout } = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
}));

vi.mock("@/lib/api", () => ({ fetchMe, logout }));

describe("UserMenu", () => {
  it("shows a login link when not authenticated", async () => {
    fetchMe.mockRejectedValueOnce(new Error("401"));
    render(<UserMenu />);

    const link = await screen.findByRole<HTMLAnchorElement>("link", { name: "로그인" });
    expect(link.getAttribute("href")).toBe("/login");
  });

  it("shows nickname and a logout button when authenticated", async () => {
    fetchMe.mockResolvedValueOnce({
      id: 1,
      nickname: "역삼동돼지엄마",
      email: null,
      profile_image_url: null,
      home_region_id: null,
    });
    render(<UserMenu />);

    await screen.findByText("역삼동돼지엄마님");
    expect(screen.getByRole("button", { name: "로그아웃" })).toBeTruthy();
  });

  it("clears the user after clicking logout", async () => {
    fetchMe.mockResolvedValueOnce({
      id: 1,
      nickname: "역삼동돼지엄마",
      email: null,
      profile_image_url: null,
      home_region_id: null,
    });
    logout.mockResolvedValueOnce({ status: "ok" });
    const user = userEvent.setup();
    render(<UserMenu />);

    await screen.findByText("역삼동돼지엄마님");
    await user.click(screen.getByRole("button", { name: "로그아웃" }));

    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "로그인" })).not.toBeNull(),
    );
  });
});
