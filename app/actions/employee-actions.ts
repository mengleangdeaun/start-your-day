"use server";

import { fetchWithAuth, getCrmPage, toQueryString } from "@/lib/crm-api";
import {
  type EmployeeFilters,
  type EmployeeRow,
  toCrmFilters,
} from "@/app/(shell)/employees/list/employees";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- as the CRM sends it
const toRow = (row: any): EmployeeRow => ({
  ulid: row.ulid,
  full_name: row.full_name,
  employee_id: row.employee_id,
  profile_image_url: row.profile_image_url ?? null,
  designation: row.designation?.name ?? "",
  department: row.department?.name ?? "",
  branch: row.branch?.name ?? "",
  phone: row.phone ?? "",
  email: row.email ?? "",
  date_of_joining: row.date_of_joining ?? null,
  is_active: Boolean(row.is_active),
});

export async function getEmployeesAction(filters: EmployeeFilters, page: number, perPage: number) {
  const query = toQueryString({ ...toCrmFilters(filters), page, per_page: perPage });
  return getCrmPage(`/hr/employees${query}`, "Failed to load employees", toRow);
}

export async function exportEmployeesAction(
  filters: EmployeeFilters
): Promise<{ success: boolean; csvText?: string; error?: string }> {
  const error = "Failed to export employees";
  try {
    const response = await fetchWithAuth(`/hr/employees/export${toQueryString(toCrmFilters(filters))}`);
    return response.ok ? { success: true, csvText: await response.text() } : { success: false, error };
  } catch (cause) {
    console.error("exportEmployeesAction error:", cause);
    return { success: false, error };
  }
}
