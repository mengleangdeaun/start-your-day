export interface EmployeeBasic {
  id: number;
  ulid?: string;
  full_name: string;
  employee_id: string;
  profile_image_url?: string | null;
  department?: { id: number; name: string };
  branch?: { id: number; name: string };
}

export interface ShiftConfigSnapshot {
  day_shift_type?: string;
  session_1_start?: string;
  session_1_end?: string;
  session_2_start?: string;
  session_2_end?: string;
  [key: string]: any;
}

export interface PolicyConfigSnapshot {
  id?: number;
  name?: string;
  late_tolerance_minutes?: number;
  early_departure_tolerance_minutes?: number;
  overtime_minimum_minutes?: number;
  [key: string]: any;
}

export interface AttendanceRecord {
  id: number;
  employee?: EmployeeBasic | null;
  date: string;
  shift_config?: ShiftConfigSnapshot | null;
  policy_config?: PolicyConfigSnapshot | null;
  check_in?: string | null;
  session_1_out_time?: string | null;
  session_2_in_time?: string | null;
  check_out?: string | null;
  status?: string;
  in_status?: string;
  out_status?: string;
  total_hours?: number | null;
  late_reason?: string | null;
  early_departure_reason?: string | null;
  late_minutes?: number;
  warning_minutes?: number;
  early_minutes?: number;
  early_departure_minutes?: number;
  overtime_minutes?: number;
  stay_late_minutes?: number;
  clock_in_location?: string | null;
  clock_out_location?: string | null;
}

export interface AttendanceFilterParams {
  start_date?: string;
  end_date?: string;
  employee_id?: string;
  branch_id?: string;
  department_id?: string;
  in_status?: string;
  out_status?: string;
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  scope?: string;
}

export interface PaginatedAttendanceResponse {
  current_page: number;
  data: AttendanceRecord[];
  first_page_url?: string;
  from?: number;
  last_page: number;
  per_page: number;
  to?: number;
  total: number;
}
