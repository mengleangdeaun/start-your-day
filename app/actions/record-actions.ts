"use server";

import { getCrm, sendCrm } from "@/lib/crm-api";
import { fileProblem } from "@/lib/files";
import { cambodiaDay, crmDay } from "@/lib/today";
import {
  type EmployeeJob,
  type EmployeeRecord,
  type RecordLookup,
  type RecordPayload,
  getRecordType,
  isRecordSlug,
} from "@/app/(shell)/records/records";

const unknownType = { success: false, error: "Unknown type of record" };

export async function getRecordsAction(
  slug: string
): Promise<{ success: boolean; data?: EmployeeRecord[]; error?: string }> {
  if (!isRecordSlug(slug)) return unknownType;
  // Only the salary movements come in pages.
  // shortcut: shows the newest 1000 of them, use the CRM's own pages and search above that
  const res = await getCrm(`/hr/${slug}?per_page=1000`, `Failed to load ${getRecordType(slug).title.toLowerCase()}`);
  return res.success ? { success: true, data: res.data.data ?? res.data } : res;
}

/** `files` holds the new files, under the names of their fields. */
export async function saveRecordAction(slug: string, payload: RecordPayload, id?: number, files?: FormData) {
  if (!isRecordSlug(slug)) return unknownType;
  const type = getRecordType(slug);
  const fallback = type.saveError ?? `Failed to save the ${type.noun}`;
  const endpoint = id ? `/hr/${slug}/${Number(id)}` : `/hr/${slug}`;

  const form = new FormData();
  for (const field of type.fields) {
    const file = files?.get(field.name);
    if (field.type !== "file" || !(file instanceof File) || file.size === 0) continue;
    // The CRM takes any file here, so this is the only check that can be trusted
    const problem = fileProblem(file, field.accept ?? "");
    if (problem) return { success: false, error: `${field.label}: ${problem}` };
    form.append(field.name, file);
  }
  if ([...form.keys()].length === 0) return sendCrm(id ? "PUT" : "POST", endpoint, fallback, payload);

  for (const [name, value] of Object.entries(payload)) {
    if (!form.has(name)) form.append(name, typeof value === "boolean" ? String(Number(value)) : String(value ?? ""));
  }
  // PHP reads files from a POST only
  if (id) form.append("_method", "PUT");
  return sendCrm("POST", endpoint, fallback, form);
}

export async function deleteRecordAction(slug: string, id: number) {
  if (!isRecordSlug(slug)) return unknownType;
  return sendCrm("DELETE", `/hr/${slug}/${Number(id)}`, `Failed to delete the ${getRecordType(slug).noun}`);
}

export async function getRecordOptionsAction(
  lookup: RecordLookup
): Promise<{ success: boolean; data?: { id: number; name: string }[]; error?: string }> {
  return getCrm(
    lookup === "designations" ? "/hr/designations?compact=1" : "/hr/award-types?compact=1",
    "Failed to load the list"
  );
}

export async function getEmployeeJobAction(
  ulid: string
): Promise<{ success: boolean; data?: EmployeeJob; error?: string }> {
  const res = await getCrm(`/hr/employees/${encodeURIComponent(ulid)}`, "Failed to load the employee");
  if (!res.success) return res;
  // The CRM also sends the bank account and address, which the browser doesn't need
  const { designation_id, base_salary } = res.data.data ?? res.data;
  return { success: true, data: { designation_id, base_salary } };
}

/** The CRM changes the salary when an approved movement is saved on or after its day. */
export async function applySalaryMovementAction(id: number): Promise<{ success: boolean; error?: string }> {
  const endpoint = `/hr/salary-movements/${Number(id)}`;
  const fallback = "Failed to apply the salary";

  // The list may be old by now
  const current = await getCrm(endpoint, fallback);
  if (!current.success) return { success: false, error: current.error };
  const { employee_id, new_salary, effective_date, type, reason, status, is_applied } = current.data;
  if (is_applied || status !== "approved" || crmDay(effective_date) > cambodiaDay()) {
    return { success: false, error: "This salary movement has just changed. Look at it again." };
  }

  const res = await sendCrm("PUT", endpoint, fallback, {
    employee_id,
    new_salary,
    effective_date: crmDay(effective_date),
    type,
    reason,
    status,
  });
  if (!res.success) return res;

  // The CRM also answers "saved" when it could not find the employee
  const after = await getCrm(endpoint, fallback);
  return after.data?.is_applied ? { success: true } : { success: false, error: fallback };
}

export async function deactivateEmployeeAction(ulid: string) {
  // Not /hr/employees: saving there without the documents deletes them
  return sendCrm("PUT", `/hr/branch-employees/${encodeURIComponent(ulid)}`, "Failed to deactivate the employee", {
    is_active: false,
  });
}
