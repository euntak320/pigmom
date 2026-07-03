import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createComment,
  createPost,
  createReview,
  deleteComment,
  deletePost,
  fetchComments,
  fetchMe,
  fetchMyGroups,
  fetchPost,
  fetchPosts,
  fetchReviews,
  joinGroup,
  leaveGroup,
  logout,
  updatePost,
} from "./api";

function mockFetchOnce(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchMe", () => {
  it("calls /auth/me with credentials included", async () => {
    const fetchMock = mockFetchOnce({ id: 1, nickname: "돼지엄마" });
    await fetchMe();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/auth/me");
    expect(init.credentials).toBe("include");
  });
});

describe("logout", () => {
  it("POSTs to /auth/logout with credentials", async () => {
    const fetchMock = mockFetchOnce({ status: "ok" });
    await logout();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/auth/logout");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("include");
  });
});

describe("joinGroup / leaveGroup / fetchMyGroups", () => {
  it("joinGroup POSTs region_id as JSON body", async () => {
    const fetchMock = mockFetchOnce({ id: 1, region_id: 5, name: "역삼동 모임" });
    await joinGroup(5);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/groups/join");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ region_id: 5 });
  });

  it("leaveGroup POSTs to the group leave endpoint", async () => {
    const fetchMock = mockFetchOnce({ status: "ok" });
    await leaveGroup(5);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/groups/5/leave");
    expect(init.method).toBe("POST");
  });

  it("fetchMyGroups GETs /groups/mine with credentials", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchMyGroups();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/groups/mine");
    expect(init.credentials).toBe("include");
  });
});

describe("posts", () => {
  it("fetchPosts builds query params", async () => {
    const fetchMock = mockFetchOnce({ total: 0, items: [] });
    await fetchPosts({ groupId: 3, limit: 10, offset: 0 });
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/posts?group_id=3&limit=10&offset=0");
  });

  it("fetchPost GETs a single post", async () => {
    const fetchMock = mockFetchOnce({ id: 1 });
    await fetchPost(1);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/posts/1");
  });

  it("createPost sends camelCase input as snake_case JSON", async () => {
    const fetchMock = mockFetchOnce({ id: 1 });
    await createPost({ groupId: 3, title: "제목", body: "본문", academyId: 7 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/posts");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      group_id: 3,
      title: "제목",
      body: "본문",
      academy_id: 7,
    });
  });

  it("updatePost PATCHes partial fields", async () => {
    const fetchMock = mockFetchOnce({ id: 1, title: "수정" });
    await updatePost(1, { title: "수정" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/posts/1");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body)).toEqual({ title: "수정" });
  });

  it("deletePost DELETEs the post", async () => {
    const fetchMock = mockFetchOnce({ status: "ok" });
    await deletePost(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/posts/1");
    expect(init.method).toBe("DELETE");
  });
});

describe("comments", () => {
  it("fetchComments GETs comments for a post", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchComments(1);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/posts/1/comments");
  });

  it("createComment POSTs body text", async () => {
    const fetchMock = mockFetchOnce({ id: 1 });
    await createComment(1, "감사합니다");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/posts/1/comments");
    expect(JSON.parse(init.body)).toEqual({ body: "감사합니다" });
  });

  it("deleteComment DELETEs a comment", async () => {
    const fetchMock = mockFetchOnce({ status: "ok" });
    await deleteComment(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/comments/1");
    expect(init.method).toBe("DELETE");
  });
});

describe("reviews", () => {
  it("fetchReviews GETs reviews for an academy", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchReviews(46092);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/academies/46092/reviews");
  });

  it("createReview POSTs author_name/rating/body as snake_case JSON", async () => {
    const fetchMock = mockFetchOnce({ id: 1 });
    await createReview(46092, { authorName: "역삼동맘", rating: 4.5, body: "친절해요" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/academies/46092/reviews");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      author_name: "역삼동맘",
      rating: 4.5,
      body: "친절해요",
    });
  });
});
