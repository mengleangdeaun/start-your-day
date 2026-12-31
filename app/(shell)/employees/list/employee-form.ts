import type { Choice, ChoiceKind } from "@/app/actions/choice-actions";
import { totalProblem } from "@/lib/files";

/** The fields have the names of the CRM. Each text has the longest length the CRM takes. */
export const textLimits = {
  full_name: 255,
  employee_id: 100,
  employee_code: 100,
  email: 255,
  phone: 50,
  gender: 10,
  date_of_birth: 10,
  date_of_joining: 10,
  employment_type: 20,
  address_line_1: 255,
  address_line_2: 255,
  city: 100,
  state: 100,
  country: 100,
  postal_code: 20,
  emergency_contact_name: 255,
  emergency_contact_relationship: 100,
  emergency_contact_phone: 50,
  base_salary: 20,
  bank_name: 255,
  account_holder_name: 255,
  account_number: 100,
  tax_payer_id: 100,
};
const choiceNames = [
  "branch_id",
  "department_id",
  "designation_id",
  "line_manager_id",
  "working_shift_id",
  "attendance_policy_id",
] as const;
const checkNames = ["is_active", "hide_celebration", "is_technician", "is_qc_person", "is_top_management"] as const;

export type TextName = keyof typeof textLimits;
export type ChoiceName = (typeof choiceNames)[number];

export type EmployeeValues = Record<TextName, string> &
  Record<ChoiceName, number | null> &
  Record<(typeof checkNames)[number], boolean> & {
    /** Never known, only set */
    password: string;
  };
export type EmployeeChanges = Partial<EmployeeValues>;

export interface EmployeeDocument {
  id: number;
  type_id: number | null;
  type: string;
  name: string;
  url: string;
}

export interface NewDocument {
  type_id: number;
  file: File;
  /** Of the file on this device */
  url: string;
}

export interface EmployeeFormData {
  /** Not there for a new employee */
  employee?: {
    values: EmployeeValues;
    /** What the employee has now, by the name of the field */
    current: Record<string, Choice | null>;
    photo: string | null;
    documents: EmployeeDocument[];
  };
  documentTypes: { id: number; name: string; is_required: boolean }[];
  choices: Partial<Record<ChoiceKind, Choice[]>>;
}

/** Takes only the fields of the form out of what the CRM sends */
export function readValues(row: Record<string, unknown>): EmployeeValues {
  return Object.fromEntries([
    ...Object.keys(textLimits).map((name) => [name, String(row[name] ?? "")]),
    ...choiceNames.map((name) => [name, row[name] ?? null]),
    ...checkNames.map((name) => [name, Boolean(row[name])]),
    ["password", ""],
  ]);
}

export const newEmployee = () => readValues({ is_active: true, employment_type: "full_time" });

/** Only what changed, so that saving can't undo what someone else changed meanwhile */
export const getChanges = (values: EmployeeValues, before: EmployeeValues) =>
  Object.fromEntries(
    Object.entries(values).filter(([name, value]) => value !== before[name as keyof EmployeeValues])
  ) as EmployeeChanges;

/** The CRM wants these three with every save */
export const withRequired = (changes: EmployeeChanges, values: EmployeeValues): EmployeeChanges => ({
  ...changes,
  full_name: values.full_name,
  employee_id: values.employee_id,
  email: values.email,
});

/** Required kinds of documents that the employee would not have after saving */
export const missingTypes = (
  types: EmployeeFormData["documentTypes"],
  documents: { type_id: number | null }[]
) => types.filter((type) => type.is_required && !documents.some(({ type_id }) => type_id === type.id));

/** What is wrong, by the name of the field */
export type Problems = Partial<Record<keyof EmployeeValues | "documents", string>>;

export function formProblems(
  values: EmployeeValues,
  { isNew, missing, mustHaveDocuments, files }: {
    isNew: boolean;
    missing: { name: string }[];
    /** The CRM checks them for a new employee, and when documents change */
    mustHaveDocuments: boolean;
    files: { size: number }[];
  }
): Problems {
  const problems: Problems = {};
  if (!values.full_name.trim()) problems.full_name = "Enter the full name.";
  if (!values.employee_id.trim()) problems.employee_id = "Enter the employee ID.";
  if (!values.branch_id) problems.branch_id = "Choose a branch.";
  if (!values.department_id) problems.department_id = "Choose a department.";
  if (!values.designation_id) problems.designation_id = "Choose a designation.";
  if (!values.employment_type) problems.employment_type = "Choose an employment type.";
  if (!/^\S+@\S+$/.test(values.email.trim())) problems.email = "Enter an email, such as dara@example.com.";
  if (values.password ? values.password.length < 6 : isNew) problems.password = "Enter at least 6 letters or numbers.";
  if (!/^(\d+(\.\d{1,2})?)?$/.test(values.base_salary.trim())) {
    problems.base_salary = "Enter an amount, such as 450 or 450.50.";
  }
  const documents =
    mustHaveDocuments && missing.length
      ? `Add these documents: ${missing.map(({ name }) => name).join(", ")}.`
      : totalProblem(files);
  if (documents) problems.documents = documents;
  return problems;
}
