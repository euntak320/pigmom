import type {
  Academy,
  Group,
  Inquiry,
  InquiryCategory,
  NearbyResult,
  Page,
  Post,
  PostComment,
  Region,
  Review,
  SortKey,
  TuitionStats,
  User,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json();
}

function getJson<T>(path: string): Promise<T> {
  return apiFetch<T>(path);
}

function mutate<T>(path: string, method: string, body?: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export function fetchRegions(parentId?: number): Promise<Region[]> {
  const query = parentId != null ? `?parent_id=${parentId}` : "";
  return getJson<Region[]>(`/regions${query}`);
}

export function fetchNearbyAcademies(
  lat: number,
  lng: number,
  limit = 6,
): Promise<NearbyResult> {
  return getJson<NearbyResult>(`/academies/nearby?lat=${lat}&lng=${lng}&limit=${limit}`);
}

export function fetchAcademies(params: {
  regionId?: number;
  sortBy?: SortKey;
  fieldName?: string | string[];
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<Page<Academy>> {
  const query = new URLSearchParams();
  if (params.regionId != null) query.set("region_id", String(params.regionId));
  if (params.sortBy) {
    query.set("sort_by", params.sortBy);
    query.set("order", "desc"); // 정원·강사 수는 많은 순이 기본
  }
  if (params.fieldName) {
    const names = Array.isArray(params.fieldName) ? params.fieldName : [params.fieldName];
    names.forEach((name) => query.append("field_name", name));
  }
  if (params.q) query.set("q", params.q);
  if (params.limit != null) query.set("limit", String(params.limit));
  if (params.offset != null) query.set("offset", String(params.offset));
  const qs = query.toString();
  return getJson<Page<Academy>>(`/academies${qs ? `?${qs}` : ""}`);
}

export function fetchAcademyFields(regionId?: number): Promise<string[]> {
  const query = regionId != null ? `?region_id=${regionId}` : "";
  return getJson<string[]>(`/academies/fields${query}`);
}

export function fetchTuitionStats(regionId?: number): Promise<TuitionStats> {
  const query = regionId != null ? `?region_id=${regionId}` : "";
  return getJson<TuitionStats>(`/academies/tuition-stats${query}`);
}

export function fetchAcademy(id: number): Promise<Academy> {
  return getJson<Academy>(`/academies/${id}`);
}

export async function fetchAcademiesByIds(ids: number[]): Promise<Academy[]> {
  const query = ids.map((id) => `ids=${id}`).join("&");
  const page = await getJson<Page<Academy>>(`/academies?${query}`);
  return page.items;
}

export function loginUrl(provider: "google" | "kakao"): string {
  return `${API_BASE}/auth/${provider}/login`;
}

export function fetchMe(): Promise<User> {
  return apiFetch<User>("/auth/me", { credentials: "include" });
}

export function logout(): Promise<{ status: string }> {
  return mutate("/auth/logout", "POST");
}

/** 지역 게시판(그룹) 조회. 아직 개설되지 않았으면 null. */
export async function fetchGroupByRegion(regionId: number): Promise<Group | null> {
  try {
    return await getJson<Group>(`/groups/by-region/${regionId}`);
  } catch {
    return null;
  }
}

export function joinGroup(regionId: number): Promise<Group> {
  return mutate<Group>("/groups/join", "POST", { region_id: regionId });
}

export function fetchMyGroups(): Promise<Group[]> {
  return apiFetch<Group[]>("/groups/mine", { credentials: "include" });
}

export function fetchPosts(params: {
  groupId?: number;
  limit?: number;
  offset?: number;
}): Promise<Page<Post>> {
  const query = new URLSearchParams();
  if (params.groupId != null) query.set("group_id", String(params.groupId));
  if (params.limit != null) query.set("limit", String(params.limit));
  if (params.offset != null) query.set("offset", String(params.offset));
  const qs = query.toString();
  return getJson<Page<Post>>(`/posts${qs ? `?${qs}` : ""}`);
}

export function fetchPost(id: number): Promise<Post> {
  return getJson<Post>(`/posts/${id}`);
}

export function createPost(input: {
  groupId: number;
  title: string;
  body: string;
}): Promise<Post> {
  return mutate<Post>("/posts", "POST", {
    group_id: input.groupId,
    title: input.title,
    body: input.body,
  });
}

export function fetchPostComments(postId: number): Promise<PostComment[]> {
  return getJson<PostComment[]>(`/posts/${postId}/comments`);
}

export function createPostComment(postId: number, body: string): Promise<PostComment> {
  return mutate<PostComment>(`/posts/${postId}/comments`, "POST", { body });
}

export function createInquiry(input: {
  category: InquiryCategory;
  title: string;
  body: string;
  email?: string;
}): Promise<Inquiry> {
  return mutate<Inquiry>("/inquiries", "POST", {
    category: input.category,
    title: input.title,
    body: input.body,
    email: input.email || undefined,
  });
}

export function fetchMyInquiries(): Promise<Inquiry[]> {
  return apiFetch<Inquiry[]>("/inquiries/me", { credentials: "include" });
}

export function fetchReviews(academyId: number): Promise<Review[]> {
  return getJson<Review[]>(`/academies/${academyId}/reviews`);
}

export function createReview(
  academyId: number,
  input: { authorName: string; rating: number; body: string },
): Promise<Review> {
  return mutate<Review>(`/academies/${academyId}/reviews`, "POST", {
    author_name: input.authorName,
    rating: input.rating,
    body: input.body,
  });
}
