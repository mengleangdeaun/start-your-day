"use server";

import { getCrm, sendCrm } from "@/lib/crm-api";
import type { Person, TeamChange } from "@/app/(shell)/employees/org-chart/org-chart";

export async function getOrgChartAction(): Promise<{ success: boolean; data?: Person[]; error?: string }> {
  const res = await getCrm("/hr/org-chart", "Failed to load the org chart");
  if (!res.success) return { success: false, error: res.error };
  return {
    success: true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- as the CRM sends it
    data: res.data.employees.map((row: any) => ({
      id: row.id,
      full_name: row.full_name ?? "",
      employee_id: row.employee_id ?? "",
      profile_image_url: row.profile_image_url ?? null,
      designation: row.designation ?? "",
      branch: row.branch ?? "",
      is_top_management: Boolean(row.is_top_management),
      manager_ids: [...new Set([row.line_manager_id, ...(row.manager_ids ?? [])].filter(Boolean))],
    })),
  };
}

export async function changeTeamAction(change: TeamChange) {
  return sendCrm("POST", "/hr/org-chart/team", "Failed to change the team", change);
}
