"use server";

import { fetchWithAuth, getCrmPage, sendCrm, toQueryString } from "@/lib/crm-api";
import type { StaffNotice, StaffNoticePayload } from "@/app/(shell)/employees/notices/notices";

interface NoticeFilters {
  search?: string;
  employee_id?: string;
  type?: string;
  branch_id?: string;
  start_date?: string;
  end_date?: string;
}

export async function getNoticesAction(filters: NoticeFilters & { page: number; per_page: number }) {
  return getCrmPage<StaffNotice>(`/hr/employee-notices${toQueryString({ ...filters })}`, "Failed to load notices", (row) => ({
    id: row.id,
    employee: row.employee && {
      full_name: row.employee.full_name,
      employee_id: row.employee.employee_id,
      profile_image_url: row.employee.profile_image_url ?? null,
    },
    branch: row.employee?.branch?.name ?? "",
    type: row.type,
    notice_date: row.notice_date,
    comment: row.comment ?? "",
    creator: row.creator?.full_name ?? "",
  }));
}

export async function addNoticeAction(payload: StaffNoticePayload) {
  return sendCrm("POST", "/hr/employee-notices", "Failed to add the notice", payload);
}

export async function deleteNoticeAction(id: number) {
  return sendCrm("DELETE", `/hr/employee-notices/${Number(id)}`, "Failed to delete the notice");
}

export async function exportNoticesAction(
  filters: NoticeFilters
): Promise<{ success: boolean; csvText?: string; error?: string }> {
  const error = "Failed to export notices";
  try {
    const response = await fetchWithAuth(`/hr/employee-notices/export${toQueryString({ ...filters })}`);
    return response.ok ? { success: true, csvText: await response.text() } : { success: false, error };
  } catch (cause) {
    console.error("exportNoticesAction error:", cause);
    return { success: false, error };
  }
}
