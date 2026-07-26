export type RegionLevel = "sido" | "sigungu" | "dong";

export interface Region {
  id: number;
  name: string;
  level: RegionLevel;
  parent_id: number | null;
}

export interface Academy {
  id: number;
  aca_asnum: string | null;
  name: string;
  region_id: number;
  registration_status: string | null;
  field_name: string | null;
  series_name: string | null;
  course_name: string | null;
  capacity: number | null;
  instructor_count: number | null;
  tuition_fee_raw: string | null;
  tuition_disclosed: boolean | null;
  is_dormitory: boolean | null;
  road_address: string | null;
  latitude: number | null;
  longitude: number | null;
  average_rating: number | null;
  review_count: number;
}

/** 내 위치 기준으로 조회한 학원 — 좌표와 거리가 항상 채워져 있다. */
export interface NearbyAcademy extends Academy {
  latitude: number;
  longitude: number;
  distance_km: number;
}

export interface NearbyResult {
  region: { id: number; name: string; full_name: string; academy_count: number };
  items: NearbyAcademy[];
}

export type SortKey = "capacity" | "instructor_count";

export interface Page<T> {
  total: number;
  items: T[];
}

export interface TuitionSummary {
  count: number;
  average: number;
  median: number;
  min: number;
  max: number;
}

export interface TuitionFieldStat extends TuitionSummary {
  field_name: string;
}

export interface TuitionStats {
  region_id: number | null;
  academy_count: number;
  overall: TuitionSummary | null;
  fields: TuitionFieldStat[];
}

export interface User {
  id: number;
  nickname: string;
  email: string | null;
  profile_image_url: string | null;
  home_region_id: number | null;
}

export interface Group {
  id: number;
  region_id: number;
  name: string;
  created_at: string;
}

export interface Post {
  id: number;
  author_id: number;
  author_nickname: string | null;
  group_id: number;
  academy_id: number | null;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface PostComment {
  id: number;
  post_id: number;
  author_id: number;
  author_nickname: string | null;
  body: string;
  created_at: string;
}

export type InquiryCategory = "correction" | "general" | "partnership";

export interface Inquiry {
  id: number;
  category: InquiryCategory;
  academy_id: number | null;
  email: string | null;
  title: string;
  body: string;
  status: "received" | "in_progress" | "done";
  created_at: string;
}

export interface Review {
  id: number;
  academy_id: number;
  author_name: string;
  rating: number;
  body: string;
  created_at: string;
}
