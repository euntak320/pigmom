import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createReview,
  fetchAcademies,
  fetchAcademiesByIds,
  fetchAcademy,
  fetchAcademyFields,
  fetchMe,
  fetchRegions,
  fetchReviews,
  logout,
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
    const fetchMock = mockFetchOnce({ id: 1, nickname: "학부모" });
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

describe("fetchRegions", () => {
  it("GETs /regions without a parent filter", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchRegions();
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/regions");
  });

  it("GETs /regions scoped to a parent_id", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchRegions(49);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/regions?parent_id=49");
  });
});

describe("fetchAcademies", () => {
  it("builds query params for region + sort + field filters", async () => {
    const fetchMock = mockFetchOnce({ total: 0, items: [] });
    await fetchAcademies({
      regionId: 49,
      sortBy: "capacity",
      fieldName: "입시.검정 및 보습",
      limit: 24,
      offset: 24,
    });
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "http://localhost:8000/academies?region_id=49&sort_by=capacity&order=desc&field_name=%EC%9E%85%EC%8B%9C.%EA%B2%80%EC%A0%95+%EB%B0%8F+%EB%B3%B4%EC%8A%B5&limit=24&offset=24",
    );
  });

  it("omits filters that are not provided", async () => {
    const fetchMock = mockFetchOnce({ total: 0, items: [] });
    await fetchAcademies({});
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/academies");
  });
});

describe("fetchAcademyFields", () => {
  it("GETs /academies/fields scoped to a region", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchAcademyFields(49);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8000/academies/fields?region_id=49",
    );
  });

  it("GETs /academies/fields nationwide when no region given", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchAcademyFields();
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/academies/fields");
  });
});

describe("fetchAcademy / fetchAcademiesByIds", () => {
  it("fetchAcademy GETs a single academy", async () => {
    const fetchMock = mockFetchOnce({ id: 1 });
    await fetchAcademy(1);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/academies/1");
  });

  it("fetchAcademiesByIds requests multiple ids and returns items", async () => {
    const fetchMock = mockFetchOnce({ total: 2, items: [{ id: 1 }, { id: 2 }] });
    const result = await fetchAcademiesByIds([1, 2]);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/academies?ids=1&ids=2");
    expect(result).toEqual([{ id: 1 }, { id: 2 }]);
  });
});

describe("reviews", () => {
  it("fetchReviews GETs reviews for an academy", async () => {
    const fetchMock = mockFetchOnce([]);
    await fetchReviews(25093);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/academies/25093/reviews");
  });

  it("createReview POSTs author_name/rating/body as snake_case JSON", async () => {
    const fetchMock = mockFetchOnce({ id: 1 });
    await createReview(25093, { authorName: "역삼동맘", rating: 4.5, body: "친절해요" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/academies/25093/reviews");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      author_name: "역삼동맘",
      rating: 4.5,
      body: "친절해요",
    });
  });
});
