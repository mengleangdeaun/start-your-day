import { format, parseISO } from "date-fns";

export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface LeaveEmployee {
  id: number;
  full_name: string;
  employee_id: string;
  profile_image_url?: string | null;
}

export interface LeaveTypeBasic {
  id: number;
  name: string;
  color?: string | null;
}

export interface LeaveRequest {
  id: number;
  employee_id: number;
  leave_type_id: number;
  duration_type: string;
  /** "2026-12-29" */
  start_date: string;
  end_date: string;
  start_time?: string | null;
  end_time?: string | null;
  total_days: number;
  reason?: string | null;
  status: LeaveStatus;
  is_long_leave?: boolean;
  rejection_reason?: string | null;
  actioned_at?: string | null;
  attachments?: string[];
  created_at: string;
  employee?: LeaveEmployee | null;
  leave_type?: LeaveTypeBasic | null;
  approver?: { id: number; full_name: string } | null;
}

/** The CRM sends the amounts as text: "18.00" */
export interface LeaveBalance {
  id: number;
  employee_id: number;
  leave_type_id: number;
  year: number;
  total_accrued: string | number;
  total_taken: string | number;
  balance: string | number;
  employee?: LeaveEmployee | null;
  leave_type?: LeaveTypeBasic | null;
}

export interface LeaveBalancePayload {
  employee_id: number;
  leave_type_id: number;
  year: number;
  total_accrued: number;
  total_taken: number;
  balance: number;
}

/** A file with the days left of many employees. The titles of the columns are the keys of each row. */
export interface LeaveBalanceImport {
  leave_type_id: number;
  year: number;
  rows: Record<string, string>[];
}

export interface LeaveBalanceImportResult {
  imported: number;
  failed: number;
  errors: { row: number; employee_id: string; message: string }[];
}

export interface LeaveTypePayload {
  name: string;
  description: string;
  max_per_year: number;
  is_paid: boolean;
  color: string;
  status: boolean;
}

export interface LeaveType extends Omit<LeaveTypePayload, "description" | "color"> {
  id: number;
  description?: string | null;
  color?: string | null;
}

export type AccrualType = "fixed" | "monthly" | "yearly";

export interface LeavePolicyPayload {
  name: string;
  description: string;
  leave_type_id: number;
  accrual_type: AccrualType;
  accrual_rate: number;
  carry_forward_limit: number;
  min_days_per_app: number;
  max_days_per_app: number;
  allow_half_day: boolean;
  allow_hourly: boolean;
  require_approval: boolean;
  top_management_threshold: number;
  status: boolean;
}

/** Days with decimals come as text here too: "18.00" */
export interface LeavePolicy
  extends Omit<LeavePolicyPayload, "description" | "accrual_rate" | "min_days_per_app" | "max_days_per_app"> {
  id: number;
  description?: string | null;
  accrual_rate: string | number;
  min_days_per_app: string | number;
  max_days_per_app: string | number;
  leave_type?: LeaveTypeBasic | null;
}

/** One employee with one leave policy. Without an active one they can't request that leave. */
export interface LeaveAssignment {
  id: number;
  employee: LeaveEmployee;
  policy: { id: number; name: string; leave_type: string; color: string | null };
  /** "2026-12-31" */
  effective_date: string;
  /** Empty for none. The CRM saves it, but doesn't stop the leave on that day. */
  expiration_date: string;
  is_active: boolean;
  approver: { id: number; full_name: string } | null;
  manager: { id: number; full_name: string } | null;
  /** Null for the limit of the policy */
  long_leave_limit: number | null;
}

/** What can change later: the person and the policy can't. */
export interface LeaveAssignmentChange {
  effective_date: string;
  expiration_date: string | null;
  approved_by: number | null;
  top_management_threshold: number | null;
  is_active: boolean;
}

export interface LeaveAssignmentPayload extends LeaveAssignmentChange {
  employee_ids: number[];
  leave_policy_id: number;
}

/** Who approves the leave, as the CRM decides it: the chosen person, or else the manager */
export function approverOf({ approver, manager }: Pick<LeaveAssignment, "approver" | "manager">) {
  const person = approver ?? manager;
  if (!person) return { name: "HR only", note: "No manager" };
  return { name: person.full_name, note: person.id === manager?.id ? "Manager" : "" };
}

/** How many of these people the CRM will skip, because they already have the policy */
export const countAssigned = (assignments: LeaveAssignment[], policyId: number, employeeIds: number[]) =>
  employeeIds.filter((id) =>
    assignments.some((item) => item.is_active && item.policy.id === policyId && item.employee.id === id)
  ).length;

// The same permissions as the CRM's own routes
export const leaveRequestPermissions = ["manage_leave_records", "view_leave_balances"];
export const leaveBalancePermissions = ["view_leave_balances", "manage_leave_allocations"];

export const leaveStatusConfig: Record<
  LeaveStatus,
  { label: string; variant: "warning" | "success" | "destructive" | "secondary" }
> = {
  pending: { label: "Pending", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "secondary" },
};

export const leaveStatusOptions = Object.entries(leaveStatusConfig).map(([value, { label }]) => ({
  value,
  label,
}));

const formatDay = (value: string) => format(parseISO(value), "MMM d, yyyy");

export const formatMoment = (value: string) => format(parseISO(value), "MMM d, yyyy, h:mm a");

export const formatLeaveDates = ({ start_date, end_date }: Pick<LeaveRequest, "start_date" | "end_date">) =>
  start_date === end_date ? formatDay(start_date) : `${formatDay(start_date)} – ${formatDay(end_date)}`;

export function formatDays(value: string | number) {
  const days = Number(value);
  return `${days.toLocaleString("en-US")} ${days === 1 ? "day" : "days"}`;
}

/** Rounded, because 18 - 5.55 is 12.45 only on paper. */
export const daysLeft = (earned: number, taken: number) => Math.round((earned - taken) * 100) / 100;

/** "2 days", or "0.5 days · First half" for part of a day. */
export function formatDuration({
  total_days,
  duration_type,
  start_time,
  end_time,
}: Pick<LeaveRequest, "total_days" | "duration_type" | "start_time" | "end_time">) {
  const part =
    duration_type === "first_half"
      ? "First half"
      : duration_type === "second_half"
        ? "Second half"
        : duration_type === "custom_time" && start_time && end_time
          ? `${start_time.slice(0, 5)} – ${end_time.slice(0, 5)}`
          : "";
  return [formatDays(total_days), part].filter(Boolean).join(" · ");
}

/** The CRM takes all days of a leave from the balance of the year it starts in. */
export const leaveYear = ({ start_date }: Pick<LeaveRequest, "start_date">) => Number(start_date.slice(0, 4));
