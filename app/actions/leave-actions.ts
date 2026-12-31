"use server";

import { revalidatePath } from "next/cache";

import { errorMessage, fetchWithAuth, getCrm, sendCrm, sendCrmForData, toQueryString } from "@/lib/crm-api";
import type {
  LeaveBalanceImport,
  LeaveBalancePayload,
  LeavePolicyPayload,
  LeaveTypePayload,
} from "@/app/(shell)/leave/leave";

export interface LeaveRequestFilters {
  search?: string;
  employee_id?: string;
  status?: string;
  /** The CRM only looks at the dates when both are set */
  start_date?: string;
  end_date?: string;
}

export async function getLeaveRequestsAction(
  filters: LeaveRequestFilters & { page?: number; per_page?: number }
) {
  return getCrm(`/hr/leave-requests${toQueryString({ ...filters })}`, "Failed to load leave requests");
}

export async function approveLeaveRequestAction(id: number) {
  // Home shows how many requests are waiting, also after going back to it
  revalidatePath("/");
  return sendCrm("POST", `/hr/leave-requests/${id}/approve`, "Failed to approve the request");
}

export async function rejectLeaveRequestAction(id: number, rejection_reason: string) {
  revalidatePath("/");
  return sendCrm("POST", `/hr/leave-requests/${id}/reject`, "Failed to reject the request", {
    rejection_reason,
  });
}

export async function deleteLeaveRequestAction(id: number) {
  revalidatePath("/");
  return sendCrm("DELETE", `/hr/leave-requests/${id}`, "Failed to delete the request");
}

export async function exportLeaveRequestsAction(filters: LeaveRequestFilters) {
  try {
    const response = await fetchWithAuth(`/hr/leave-requests/export${toQueryString({ ...filters })}`);

    if (!response.ok) {
      return { success: false, error: "Failed to export leave requests" };
    }

    return { success: true, csvText: await response.text() };
  } catch (error) {
    console.error("exportLeaveRequestsAction error:", error);
    return { success: false, error: errorMessage(error, "Connection error while exporting leave requests") };
  }
}

export async function getLeaveBalancesAction(filters: {
  year: number;
  search?: string;
  employee_id?: string | number;
  leave_type_id?: number;
  page?: number;
  per_page?: number;
}) {
  return getCrm(`/hr/leave-balances${toQueryString(filters)}`, "Failed to load leave balances");
}

export async function createLeaveBalanceAction(payload: LeaveBalancePayload) {
  const res = await sendCrm("POST", "/hr/leave-balances", "Failed to add the balance", payload);
  if (res.error?.includes("already")) {
    res.error = "This employee already has a balance for that leave type and year. Edit that one instead.";
  }
  return res;
}

/** `before` holds the days the form was opened with. */
export async function updateLeaveBalanceAction(
  id: number,
  payload: LeaveBalancePayload,
  before: Pick<LeaveBalancePayload, "total_accrued" | "total_taken">
) {
  // The CRM replaces the days as they are sent, so leave approved meanwhile would be lost
  const current = await getCrm(`/hr/leave-balances/${id}`, "Failed to check the balance");
  if (!current.success) return { success: false, error: current.error as string };
  if (
    Number(current.data.total_accrued) !== before.total_accrued ||
    Number(current.data.total_taken) !== before.total_taken
  ) {
    return { success: false, error: "This balance has just changed. Close this window and open it again." };
  }

  return sendCrm("PUT", `/hr/leave-balances/${id}`, "Failed to save the balance", payload);
}

export async function importLeaveBalancesAction(payload: LeaveBalanceImport) {
  return sendCrmForData("POST", "/hr/leave-balances/import", "Failed to import the balances", payload);
}

export async function getLeaveTypesAction() {
  return getCrm("/hr/leave-types", "Failed to load leave types");
}

export async function saveLeaveTypeAction(payload: LeaveTypePayload, id?: number) {
  const fallback = "Failed to save the leave type";
  return id
    ? sendCrm("PUT", `/hr/leave-types/${id}`, fallback, payload)
    : sendCrm("POST", "/hr/leave-types", fallback, payload);
}

export async function getLeavePoliciesAction() {
  return getCrm("/hr/leave-policies", "Failed to load leave policies");
}

export async function saveLeavePolicyAction(payload: LeavePolicyPayload, id?: number) {
  const fallback = "Failed to save the leave policy";
  return id
    ? sendCrm("PUT", `/hr/leave-policies/${id}`, fallback, payload)
    : sendCrm("POST", "/hr/leave-policies", fallback, payload);
}
