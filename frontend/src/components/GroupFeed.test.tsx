import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import GroupFeed from "./GroupFeed";

const fetchMyGroups = vi.fn();
const fetchPosts = vi.fn();

vi.mock("@/lib/api", () => ({
  fetchMyGroups: (...args: unknown[]) => fetchMyGroups(...args),
  fetchPosts: (...args: unknown[]) => fetchPosts(...args),
}));

describe("GroupFeed", () => {
  it("prompts to join when the user has no group for this region", async () => {
    fetchMyGroups.mockResolvedValueOnce([]);
    render(<GroupFeed regionId={3} />);

    await screen.findByText("홈으로 돌아가 모임에 가입", { exact: false });
  });

  it("prompts to log in when fetching groups fails", async () => {
    fetchMyGroups.mockRejectedValueOnce(new Error("401"));
    render(<GroupFeed regionId={3} />);

    await screen.findByText("로그인", { exact: false });
  });

  it("renders the group name and post list when a matching group exists", async () => {
    fetchMyGroups.mockResolvedValueOnce([{ id: 10, region_id: 3, name: "역삼동 모임", created_at: "" }]);
    fetchPosts.mockResolvedValueOnce({ total: 0, items: [] });
    render(<GroupFeed regionId={3} />);

    await screen.findByText("역삼동 모임");
    expect(fetchPosts).toHaveBeenCalledWith({ groupId: 10, limit: 20, offset: 0 });
  });
});
