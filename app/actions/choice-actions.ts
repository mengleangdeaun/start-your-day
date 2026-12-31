"use server";

import { getCrmList } from "@/lib/crm-api";

export type ChoiceKind =
  | "branches"
  | "departments"
  | "designations"
  | "sections"
  | "business-units"
  | "employees"
  | "working-shifts"
  | "attendance-policies";

export interface Choice {
  id: number;
  name: string;
  /** Branches only: a branch is in one section at a time */
  section_id?: number | null;
  /** Departments only: the branches that have it */
  branch_ids?: number[];
  /** Designations only: the departments that have it */
  department_ids?: number[];
  /** Employees only: some CRM addresses want this instead of the id */
  ulid?: string;
  /** Employees only */
  branch_id?: number | null;
  department_id?: number | null;
}

const endpoints: Record<ChoiceKind, string> = {
  // Inactive ones too: a section that is saved without one of its branches loses it
  branches: "/hr/branches?compact=1&all_statuses=1",
  departments: "/hr/departments?compact=1",
  designations: "/hr/designations?compact=1",
  sections: "/hr/sections?compact=1",
  "business-units": "/hr/business-units",
  employees: "/hr/employees?compact=true&without_branch_isolation=true",
  "working-shifts": "/attendance/working-shifts?compact=1",
  "attendance-policies": "/attendance/attendance-policies?compact=1",
};

const toIds = (rows: { id: number }[] = []) => rows.map(({ id }) => id);

/** What a form can choose from */
export async function getChoicesAction(kind: ChoiceKind) {
  if (!Object.hasOwn(endpoints, kind)) return { success: false, error: "Unknown list" };
  return getCrmList<Choice>(endpoints[kind], "Failed to load the list", (row) => {
    const name = row.name ?? [row.full_name, row.employee_id].filter(Boolean).join(" · ");
    return {
      id: row.id,
      name: row.status === "inactive" ? `${name} (inactive)` : name,
      section_id: row.section_id,
      branch_ids: kind === "departments" ? toIds(row.branches) : undefined,
      department_ids: kind === "designations" ? toIds(row.departments) : undefined,
      ...(kind === "employees" && { ulid: row.ulid, branch_id: row.branch_id, department_id: row.department_id }),
    };
  });
}
