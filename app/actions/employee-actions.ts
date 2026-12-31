"use server";

import { fetchWithAuth, getCrm, getCrmPage, toQueryString } from "@/lib/crm-api";
import {
  type EmployeeDetails,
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

/** The CRM sends only the id. This also finds a manager who left or is in another branch. */
async function getManagerName(id: number | null) {
  if (!id) return "";
  const res = await getCrm(`/hr/employees/lookup?limit=1&selected_id=${Number(id)}`, "Failed to load the manager");
  const people: { id: number; full_name: string }[] = res.data?.data ?? [];
  return people.find((person) => person.id === id)?.full_name ?? "Unknown";
}

export async function getEmployeeAction(
  ulid: string
): Promise<{ success: boolean; data?: EmployeeDetails; error?: string }> {
  // The CRM's own message about an unknown employee is technical
  const error = "Could not load this employee. They may be deleted, or in a branch you can't see.";
  const res = await getCrm(`/hr/employees/${encodeURIComponent(ulid)}`, error);
  if (!res.success) return { success: false, error };

  // This answer also has pay, bank details and documents: only name what the page shows
  const row = res.data;
  return {
    success: true,
    data: {
      ...toRow(row),
      id: row.id,
      manager: await getManagerName(row.line_manager_id),
      employment_type: row.employment_type ?? "",
      working_shift: row.working_shift?.name ?? "",
      attendance_policy: row.attendance_policy?.name ?? "",
      address: [row.address_line_1, row.address_line_2, row.city, row.state, row.postal_code, row.country]
        .filter(Boolean)
        .join(", "),
      gender: row.gender ?? "",
      date_of_birth: row.date_of_birth ?? null,
      emergency_name: row.emergency_contact_name ?? "",
      emergency_relationship: row.emergency_contact_relationship ?? "",
      emergency_phone: row.emergency_contact_phone ?? "",
    },
  };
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
