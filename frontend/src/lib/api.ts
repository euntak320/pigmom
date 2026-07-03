import type { Academy, Comment, Group, Page, Post, Region, Review, SortKey, User } from "./types";

const API_BASE =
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

export function fetchAcademies(params: {
  regionId?: number;
  sortBy?: SortKey;
  fieldName?: string;
  limit?: number;
  offset?: number;
}): Promise<Page<Academy>> {
  const query = new URLSearchParams();
  if (params.regionId != null) query.set("region_id", String(params.regionId));
  if (params.sortBy) {
    query.set("sort_by", params.sortBy);
    query.set("order", "desc"); // 정원·강사 수는 많은 순이 기본
  }
  if (params.fieldName) query.set("field_name", params.fieldName);
  if (params.limit != null) query.set("limit", String(params.limit));
  if (params.offset != null) query.set("offset", String(params.offset));
  const qs = query.toString();
  return getJson<Page<Academy>>(`/academies${qs ? `?${qs}` : ""}`);
}

export function fetchAcademyFields(regionId?: number): Promise<string[]> {
  const query = regionId != null ? `?region_id=${regionId}` : "";
  return getJson<string[]>(`/academies/fields${query}`);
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

export function joinGroup(regionId: number): Promise<Group> {
  return mutate<Group>("/groups/join", "POST", { region_id: regionId });
}

export function leaveGroup(groupId: number): Promise<{ status: string }> {
  return mutate(`/groups/${groupId}/leave`, "POST");
}

export function fetchMyGroups(): Promise<Group[]> {
  return apiFetch<Group[]>("/groups/mine", { credentials: "include" });
}

export function fetchPosts(params: {
  groupId?: number;
  academyId?: number;
  limit?: number;
  offset?: number;
}): Promise<Page<Post>> {
  const query = new URLSearchParams();
  if (params.groupId != null) query.set("group_id", String(params.groupId));
  if (params.academyId != null) query.set("academy_id", String(params.academyId));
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
  academyId?: number;
}): Promise<Post> {
  return mutate<Post>("/posts", "POST", {
    group_id: input.groupId,
    title: input.title,
    body: input.body,
    academy_id: input.academyId,
  });
}

export function updatePost(id: number, input: { title?: string; body?: string }): Promise<Post> {
  return mutate<Post>(`/posts/${id}`, "PATCH", input);
}

export function deletePost(id: number): Promise<{ status: string }> {
  return mutate(`/posts/${id}`, "DELETE");
}

export function fetchComments(postId: number): Promise<Comment[]> {
  return getJson<Comment[]>(`/posts/${postId}/comments`);
}

export function createComment(postId: number, body: string): Promise<Comment> {
  return mutate<Comment>(`/posts/${postId}/comments`, "POST", { body });
}

export function deleteComment(id: number): Promise<{ status: string }> {
  return mutate(`/comments/${id}`, "DELETE");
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
