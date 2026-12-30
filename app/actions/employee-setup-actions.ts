"use server";

import { getCrm, getCrmPage, sendCrm, toQueryString } from "@/lib/crm-api";
import type { EmployeeSetup, EmployeeSetupPayload } from "@/app/(shell)/settings/employee-setup/employee-setup";

const toChoice = (row?: { id: number; name?: string; full_name?: string } | null) =>
  row ? { id: row.id, name: row.name ?? row.full_name ?? "" } : null;

export async function getEmployeeSetupsAction(filters: {
  search?: string;
  /** The ulid, not the id */
  employee_id?: string;
  status?: string;
  sort_by: string;
  sort_direction: string;
  page: number;
  per_page: number;
}) {
  const query = toQueryString(filters);
  return getCrmPage<EmployeeSetup>(`/attendance/employee-config${query}`, "Failed to load employees", (row) => ({
    ulid: row.ulid,
    full_name: row.full_name,
    employee_id: row.employee_id,
    profile_image_url: row.profile_image_url ?? null,
    branch: row.branch?.name ?? "",
    department: row.department?.name ?? "",
    designation: row.designation?.name ?? "",
    shift: toChoice(row.working_shift),
    policy: toChoice(row.attendance_policy),
    manager: toChoice(row.line_manager),
    manager_code: row.line_manager?.employee_id ?? "",
    telegram_user_id: row.telegram_user_id ?? "",
    is_active: Boolean(row.is_active),
    // The id of the phone itself stays here
    has_phone: row.device_binding_status === "bound",
  }));
}

export async function saveEmployeeSetupAction(ulid: string, changes: Partial<EmployeeSetupPayload>) {
  return sendCrm(
    "PUT",
    `/attendance/employee-config/${encodeURIComponent(ulid)}`,
    "Failed to save the changes",
    changes
  );
}

/** The link in the login QR code. It works like a password: don't log or keep it. */
export async function getLoginLinkAction(
  ulid: string
): Promise<{ success: boolean; data?: string; error?: string }> {
  const fallback = "Failed to load the QR code";
  const res = await getCrm(`/attendance/employee-qr/${encodeURIComponent(ulid)}`, fallback);
  if (!res.success) return { success: false, error: res.error };
  return res.data.url ? { success: true, data: res.data.url } : { success: false, error: fallback };
}

export async function forgetPhoneAction(ulid: string) {
  return sendCrm("POST", "/attendance/device-unbind", "Failed to remove the phone", { employee_id: ulid });
}
