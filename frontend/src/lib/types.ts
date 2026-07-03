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
}

export type SortKey = "capacity" | "instructor_count";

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
