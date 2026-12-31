"use server";

import { getCurrentUserAction } from "@/app/actions/auth-actions";
import { type Choice, type ChoiceKind, getChoicesAction } from "@/app/actions/choice-actions";
import { getDocumentTypesAction } from "@/app/actions/settings-actions";
import { fetchWithAuth, getCrm, getCrmList, getCrmPage, sendCrm, sendCrmForData, toQueryString } from "@/lib/crm-api";
import { FILE_ACCEPT, MAX_TOTAL_SIZE, PHOTO_ACCEPT, fileProblem, totalProblem } from "@/lib/files";
import { crmDay } from "@/lib/today";
import { type BranchEmployee, type SwitchChange, readChange } from "@/app/(shell)/employees/branch/branch-employees";
import { type EmployeeChanges, type EmployeeFormData, type Problems, readValues } from "@/app/(shell)/employees/list/employee-form";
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

/** Everyone of a branch, or of all branches the user may see */
export async function getBranchEmployeesAction(branchId: string) {
  const res = await getCrmList<BranchEmployee>(
    `/hr/branch-employees${toQueryString({ branch_id: branchId })}`,
    "Failed to load the employees",
    (row) => ({
      ulid: row.ulid,
      full_name: row.full_name,
      employee_id: row.employee_id ?? "",
      profile_image_url: row.profile_image_url ?? null,
      designation: row.designation?.name ?? "",
      department: row.department?.name ?? "",
      is_technician: Boolean(row.is_technician),
      is_qc_person: Boolean(row.is_qc_person),
      is_active: Boolean(row.is_active),
      changed_on: crmDay(row.updated_at),
    })
  );
  // The CRM puts the newest first
  return { ...res, data: res.data?.sort((a, b) => a.full_name.localeCompare(b.full_name)) };
}

/** Not /hr/employees: saving there without the documents deletes them */
export async function updateBranchEmployeeAction(ulid: string, change: SwitchChange) {
  return sendCrm(
    "PUT",
    `/hr/branch-employees/${encodeURIComponent(ulid)}`,
    "Could not save the change",
    readChange(change)
  );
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

const formChoices: ChoiceKind[] = [
  "branches",
  "departments",
  "designations",
  "employees",
  "working-shifts",
  "attendance-policies",
];

/** Everything the form needs, in one go: Next.js runs actions one after another. */
export async function getEmployeeFormAction(
  ulid?: string
): Promise<{ success: boolean; data?: EmployeeFormData; error?: string }> {
  const error = "Could not load the form. Please try again.";
  const [user, res, types, ...lists] = await Promise.all([
    getCurrentUserAction().catch(() => null),
    ulid ? getCrm(`/hr/employees/${encodeURIComponent(ulid)}`, error) : null,
    getDocumentTypesAction(),
    ...formChoices.map(getChoicesAction),
  ]);

  // The CRM also sends pay and documents to people who may only view employees. The form is not for them.
  const canManage =
    user?.permissions.includes("manage_employees") || user?.roles.some(({ slug }) => slug === "super-admin");
  if (!canManage || (res && !res.success) || !types.success) return { success: false, error };

  // A list that did not load is left out. Its field then loads it again, and shows why it can't.
  const choices: EmployeeFormData["choices"] = {};
  formChoices.forEach((kind, index) => (choices[kind] = lists[index].data));

  const row = res?.data;
  const managerId: number | null = row?.line_manager_id ?? null;
  const current: Record<string, Choice | null> = {
    branch_id: row?.branch && { id: row.branch.id, name: row.branch.name },
    department_id: row?.department && { id: row.department.id, name: row.department.name },
    designation_id: row?.designation && { id: row.designation.id, name: row.designation.name },
    working_shift_id: row?.working_shift && { id: row.working_shift.id, name: row.working_shift.name },
    attendance_policy_id: row?.attendance_policy && { id: row.attendance_policy.id, name: row.attendance_policy.name },
    // Managers who left are not in the list
    line_manager_id:
      managerId && !choices.employees?.some(({ id }) => id === managerId)
        ? { id: managerId, name: await getManagerName(managerId) }
        : null,
  };

  return {
    success: true,
    data: {
      choices,
      documentTypes: types.data!
        .filter((type) => type.status || type.is_required)
        .map(({ id, name, is_required }) => ({ id, name, is_required })),
      employee: row && {
        values: readValues(row),
        current,
        photo: row.profile_image_url ?? null,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- as the CRM sends it
        documents: (row.documents ?? []).map((document: any) => ({
          id: document.id,
          type_id: document.document_type_id ?? null,
          type: document.document_type?.name ?? "",
          name: document.media_name ?? "File",
          url: document.media_url ?? "",
        })),
      },
    },
  };
}

/**
 * Adds an employee, or changes the one with this ulid. `files` holds "photo", and for each new document a
 * "document" with its "document_type" at the same place. Documents that are not mentioned stay as they are.
 */
export async function saveEmployeeAction(
  changes: EmployeeChanges,
  removedDocumentIds: number[],
  files: FormData,
  ulid?: string
): Promise<{ success: boolean; ulid?: string; error?: string; problems?: Problems }> {
  const photo = files.get("photo");
  const documents = files.getAll("document").filter((file) => file instanceof File);
  const types = files.getAll("document_type");

  // The CRM takes any file here, so this is the only check that can be trusted
  const problem =
    (photo instanceof File && fileProblem(photo, PHOTO_ACCEPT)) ||
    documents.map((file) => fileProblem(file, FILE_ACCEPT, MAX_TOTAL_SIZE)).find(Boolean) ||
    totalProblem([...(photo instanceof File ? [photo] : []), ...documents]);
  if (problem) return { success: false, error: problem };

  const form = new FormData();
  for (const [name, value] of Object.entries(changes)) {
    form.append(name, typeof value === "boolean" ? String(Number(value)) : String(value ?? ""));
  }
  if (photo instanceof File) form.append("profile_image", photo);
  documents.forEach((file, index) => {
    form.append(`documents[${index}][document_type_id]`, String(types[index] ?? ""));
    form.append(`documents[${index}][media_file]`, file);
  });
  removedDocumentIds.forEach((id) => form.append("removed_document_ids[]", String(Number(id))));
  // PHP reads files from a POST only
  if (ulid) form.append("_method", "PUT");

  const endpoint = ulid ? `/hr/employees/${encodeURIComponent(ulid)}` : "/hr/employees";
  const res = await sendCrmForData("POST", endpoint, "Failed to save the employee", form);
  if (res.success) return { success: true, ulid: res.data.ulid };

  const problems = Object.entries(res.fieldErrors ?? {}).map(([name, texts]) => [name, texts[0]]);
  return { success: false, error: res.error, problems: Object.fromEntries(problems) };
}
