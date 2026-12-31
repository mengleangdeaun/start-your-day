"use server";

import { revalidatePath } from "next/cache";

import { getCrmList, getCrmPage, saveToCrm, sendCrm, toQueryString } from "@/lib/crm-api";
import { crmDay } from "@/lib/today";
import type {
  DayOffEmployee,
  DayOffPayload,
  DayOffRequest,
} from "@/app/(shell)/leave/day-off";
import type { Holiday, HolidayPayload } from "@/app/(shell)/leave/holidays/holidays";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- as the CRM sends it
type Row = any;

const toEmployee = (row: Row) => ({
  id: row.id,
  full_name: row.full_name,
  employee_id: row.employee_id,
  profile_image_url: row.profile_image_url ?? null,
});

const toPattern = (row: Row, days: string[] | null) => ({
  frequency: row.frequency ?? "weekly",
  days_off: days ?? [],
  weeks_of_month: (row.weeks_of_month ?? []).map(Number),
  specific_dates: row.specific_dates ?? [],
  effective_from: crmDay(row.effective_from),
  effective_to: crmDay(row.effective_to) || null,
});

export async function getDayOffEmployeesAction(filters: {
  search?: string;
  employee_id?: string;
  branch_id?: string;
  page: number;
  per_page: number;
}) {
  return getCrmPage<DayOffEmployee>(`/hr/day-offs${toQueryString(filters)}`, "Failed to load the days off", (row) => ({
    ...toEmployee(row),
    branch: row.branch?.name ?? "",
    department: row.department?.name ?? "",
    shift: row.working_shift?.name ?? "",
    day_off: row.active_day_off && {
      id: row.active_day_off.id,
      notes: row.active_day_off.notes ?? "",
      ...toPattern(row.active_day_off, row.active_day_off.days_off),
    },
    shift_days_off: row.active_day_off ? [] : (row.resolved_days_off ?? []),
  }));
}

export async function saveDayOffAction(payload: DayOffPayload) {
  return sendCrm("POST", "/hr/day-offs", "Failed to save the day off", payload);
}

export async function removeDayOffAction(id: number) {
  return sendCrm("DELETE", `/hr/day-offs/${Number(id)}`, "Failed to remove the day off");
}

export async function getDayOffRequestsAction(filters: {
  search?: string;
  employee_id?: string;
  status?: string;
  page: number;
  per_page: number;
}) {
  return getCrmPage<DayOffRequest>(`/hr/day-off-requests${toQueryString(filters)}`, "Failed to load the requests", (row) => ({
    id: row.id,
    employee: row.employee && toEmployee(row.employee),
    current_days_off: row.current_days_off ?? [],
    ...toPattern(row, row.requested_days_off),
    reason: row.reason ?? "",
    status: row.status,
    approver: row.approver?.full_name ?? "",
    rejection_reason: row.rejection_reason ?? "",
    created_at: row.created_at,
  }));
}

export async function approveDayOffRequestAction(id: number) {
  // Home shows how many requests are waiting, also after going back to it
  revalidatePath("/");
  return sendCrm("POST", `/hr/day-off-requests/${Number(id)}/approve`, "Failed to approve the request");
}

export async function rejectDayOffRequestAction(id: number, rejection_reason: string) {
  revalidatePath("/");
  return sendCrm("POST", `/hr/day-off-requests/${Number(id)}/reject`, "Failed to reject the request", {
    rejection_reason,
  });
}

export async function getHolidaysAction() {
  const res = await getCrmList<Holiday>("/hr/holidays", "Failed to load holidays", (row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    category: row.category,
    start_date: crmDay(row.start_date),
    end_date: crmDay(row.end_date),
    is_paid: Boolean(row.is_paid),
    is_half_day: Boolean(row.is_half_day),
    branches: (row.branches ?? []).map((branch: Row) => ({ id: branch.id, name: branch.name })),
    employees: (row.employees ?? []).map((person: Row) => ({ id: person.id, name: person.full_name })),
  }));
  res.data?.sort((a, b) => b.start_date.localeCompare(a.start_date));
  return res;
}

export async function saveHolidayAction(payload: HolidayPayload, id?: number) {
  return saveToCrm("/hr/holidays", "Failed to save the holiday", payload, id);
}

export async function deleteHolidayAction(id: number) {
  return sendCrm("DELETE", `/hr/holidays/${Number(id)}`, "Failed to delete the holiday");
}
