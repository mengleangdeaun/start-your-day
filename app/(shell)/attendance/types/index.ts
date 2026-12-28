export interface EmployeeBasic {
  id: number;
  ulid?: string;
  full_name: string;
  employee_id: string;
  profile_image_url?: string | null;
  department?: { id: number; name: string };
  branch?: { id: number; name: string };
}

/** The shift of that day, with times as "HH:mm". */
export interface ShiftConfigSnapshot {
  is_working?: boolean;
  day_shift_type?: string;
  start_time?: string | null;
  end_time?: string | null;
  break_start?: string | null;
  break_end?: string | null;
}

export interface PolicyConfigSnapshot {
  id?: number;
  name?: string;
  late_tolerance_minutes?: number;
  early_departure_tolerance_minutes?: number;
  overtime_minimum_minutes?: number;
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

// The values below are the exact words the CRM stores, and its filters compare them as they are
export const inStatusOptions = [
  { value: "In-On time", label: "On time" },
  { value: "Early", label: "Early" },
  { value: "Warning", label: "Warning" },
  { value: "Late", label: "Late" },
];

export const outStatusOptions = [
  { value: "Out-On time", label: "On time" },
  { value: "Stay Late", label: "Stayed late" },
  { value: "Overtime", label: "Overtime" },
  { value: "Early Departure", label: "Left early" },
];

/** The CRM fills in "Present" before anyone has clocked out, so that is not a status yet. */
export const getOutStatus = (record: AttendanceRecord) =>
  record.session_1_out_time || record.check_out ? record.out_status : null;

export function formatTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return isNaN(date.getTime())
    ? value
    : date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}
