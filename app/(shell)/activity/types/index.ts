export type ActivityStatus = "submitted" | "reviewed" | "flagged";

export interface EmployeeBasic {
  id: number;
  full_name: string;
  employee_id: string;
  profile_image_url?: string | null;
  designation?: { name: string };
  branch?: { id?: number; name: string };
}

export interface HrActivity {
  id: number;
  employee: EmployeeBasic;
  photo_url: string;
  attachment_urls?: string[];
  activity_type?: string;
  submitted_at: string;
  activity_date?: string;
  latitude?: string | number;
  longitude?: string | number;
  location_name?: string;
  status: ActivityStatus;
  comment?: string;
  admin_note?: string;
}

export interface HrActivityFilterParams {
  date_from?: string;
  date_to?: string;
  employee_id?: string;
  branch_id?: string;
  status?: string;
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_dir?: string;
}

export interface PaginatedHrActivityResponse {
  data: HrActivity[];
  links?: {
    first?: string;
    last?: string;
    prev?: string;
    next?: string;
  };
  meta?: {
    current_page: number;
    from?: number;
    last_page: number;
    per_page: number;
    to?: number;
    total: number;
  };
}
