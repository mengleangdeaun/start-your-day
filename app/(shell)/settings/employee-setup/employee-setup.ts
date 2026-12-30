import type { Choice } from "@/app/actions/choice-actions";

export interface EmployeeSetup {
  ulid: string;
  full_name: string;
  employee_id: string;
  profile_image_url: string | null;
  branch: string;
  department: string;
  designation: string;
  shift: Choice | null;
  policy: Choice | null;
  manager: Choice | null;
  manager_code: string;
  telegram_user_id: string;
  is_active: boolean;
  /** Only this phone can clock in for the employee */
  has_phone: boolean;
}

export interface EmployeeSetupPayload {
  working_shift_id: number | null;
  attendance_policy_id: number | null;
  line_manager_id: number | null;
  telegram_user_id: string;
  is_active: boolean;
}
