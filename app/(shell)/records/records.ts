import { format, parseISO } from "date-fns";
import { crmDay } from "@/lib/today";

export interface RecordEmployee {
  id: number;
  full_name: string;
  employee_id?: string | null;
  employee_code?: string | null;
  profile_image_url?: string | null;
}

/** A row of any record type. The CRM sends amounts as text: "550.00". */
export interface EmployeeRecord {
  id: number;
  employee_id: number;
  employee?: RecordEmployee | null;
  [field: string]: unknown;
}

/** What the forms need to know about the employee's job */
export interface EmployeeJob {
  designation_id: number | null;
  base_salary: string | number | null;
}

export type RecordValues = Record<string, string | boolean>;
export type RecordPayload = Record<string, string | number | boolean | null>;
export type RecordLookup = "designations" | "award-types";

interface Option {
  value: string;
  label: string;
}

export interface RecordField {
  name: string;
  label: string;
  /** "link" only shows a file that was added in the CRM */
  type: "text" | "textarea" | "date" | "number" | "select" | "lookup" | "check" | "file" | "link";
  required?: boolean;
  /** The value for a new record */
  initial?: string | { from: "today" | "user" };
  options?: Option[];
  lookup?: RecordLookup;
  /** Number without decimals */
  whole?: boolean;
  /** The field with the address of the file, when that is another one */
  urlField?: string;
  accept?: string;
  when?: (values: RecordValues) => boolean;
}

interface BadgeStyle {
  label: string;
  variant: "warning" | "success" | "destructive" | "secondary";
}

export interface RecordType {
  title: string;
  description: string;
  /** One record in lower case: "salary movement" */
  noun: string;
  permission: string;
  fields: RecordField[];
  /** The text of a cell, and a smaller line under it */
  columns: { label: string; cell: (record: EmployeeRecord) => [string, string?] }[];
  badge?: { field: string; label: string; styles: Record<string, BadgeStyle> };
  /** Why the form can't be saved */
  problem?: (values: RecordValues, record: EmployeeRecord | null, job?: EmployeeJob) => string | undefined;
  /** What saving does, or does not do */
  note?: (values: RecordValues, today: string) => string | undefined;
  /** Why the record can only be viewed */
  locked?: (record: EmployeeRecord) => string | undefined;
  /** Something the CRM does not do by itself once the day has come */
  followUp?: { action: "apply" | "deactivate"; isDue: (record: EmployeeRecord, today: string) => boolean };
  deleteNote?: string;
  saveError?: string;
}

const text = (value: unknown) => (value == null ? "" : String(value));
const day = (value: unknown) => crmDay(text(value));
const nameOf = (value: unknown) => (value as { name?: string } | null | undefined)?.name || "—";
const optionsOf = (labels: string[]): Option[] => labels.map((label) => ({ value: label, label }));

export const formatDay = (value: unknown) => (day(value) ? format(parseISO(day(value)), "MMM d, yyyy") : "—");

export const formatMoney = (value: unknown) =>
  Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" });

/** "+$50.00" */
export const formatChange = (from: unknown, to: unknown) => {
  const change = Number(to) - Number(from);
  return `${change > 0 ? "+" : ""}${formatMoney(change)}`;
};

const approval = {
  field: "status",
  label: "Status",
  styles: {
    pending: { label: "Pending", variant: "warning" },
    approved: { label: "Approved", variant: "success" },
    rejected: { label: "Rejected", variant: "destructive" },
  },
} satisfies RecordType["badge"];

const optionsOfBadge = (styles: Record<string, BadgeStyle>): Option[] =>
  Object.entries(styles).map(([value, { label }]) => ({ value, label }));

const statusField: RecordField = {
  name: "status",
  label: "Status",
  type: "select",
  required: true,
  initial: "pending",
  options: optionsOfBadge(approval.styles),
};

const movementTypes: Option[] = [
  { value: "increment", label: "Raise" },
  { value: "adjustment", label: "Adjustment" },
  { value: "promotion", label: "Promotion" },
  { value: "initial", label: "Starting salary" },
];

const severities = {
  low: { label: "Low", variant: "secondary" },
  medium: { label: "Medium", variant: "warning" },
  high: { label: "High", variant: "destructive" },
} satisfies Record<string, BadgeStyle>;

const noSalary =
  "This employee has no salary in the CRM yet. Set the base salary on the employee there first.";
const noSalaryError = "It could not be saved. The employee may have no base salary in the CRM yet.";

// The same for a resignation and a termination
const exitFields: RecordField[] = [
  { name: "exit_interview_conducted", label: "Exit interview done", type: "check" },
  {
    name: "exit_interview_date",
    label: "Exit interview date",
    type: "date",
    when: (values) => Boolean(values.exit_interview_conducted),
  },
  {
    name: "exit_feedback",
    label: "Exit feedback",
    type: "textarea",
    when: (values) => Boolean(values.exit_interview_conducted),
  },
  { name: "document", label: "Document", type: "link" },
];
const noticeField: RecordField = {
  name: "notice_period",
  label: "Notice period (days)",
  type: "number",
  whole: true,
  required: true,
  initial: "30",
};
const exitProblem = (values: RecordValues) =>
  // The CRM keeps it in one byte
  Number(values.notice_period) > 255 ? "The notice period can't be more than 255 days." : undefined;
const exitNote = (values: RecordValues) =>
  values.status === "approved"
    ? "The employee stays active until you choose Deactivate in the list, from the last day on."
    : undefined;
const deactivateFrom = (field: string): RecordType["followUp"] => ({
  action: "deactivate",
  isDue: (record, today) => record.status === "approved" && day(record[field]) <= today,
});

export const recordTypes = {
  promotions: {
    title: "Promotions",
    description: "New job titles, with a new salary if there is one.",
    noun: "promotion",
    permission: "manage_promotions",
    fields: [
      { name: "previous_designation_id", label: "Current job title", type: "lookup", lookup: "designations", required: true },
      { name: "new_designation_id", label: "New job title", type: "lookup", lookup: "designations", required: true },
      { name: "promotion_date", label: "Decided on", type: "date", required: true, initial: { from: "today" } },
      { name: "effective_date", label: "Starts on", type: "date", required: true, initial: { from: "today" } },
      { name: "new_salary", label: "New salary", type: "number" },
      statusField,
      { name: "reason", label: "Reason", type: "textarea" },
      { name: "document", label: "Document", type: "file", accept: "image/jpeg,image/png,image/webp,application/pdf" },
    ],
    columns: [
      { label: "Job title", cell: (r) => [nameOf(r.new_designation), `Was ${nameOf(r.previous_designation)}`] },
      { label: "Starts on", cell: (r) => [formatDay(r.effective_date)] },
      { label: "New salary", cell: (r) => [Number(r.new_salary) ? formatMoney(r.new_salary) : "No change"] },
    ],
    badge: approval,
    problem: (values, _, job) => {
      if (values.new_designation_id && values.new_designation_id === values.previous_designation_id) {
        return "The new job title is the same as the current one.";
      }
      if (Number(values.new_salary) && job && job.base_salary == null) return noSalary;
    },
    note: (values) =>
      values.status === "approved"
        ? "The job title of the employee is not changed: do that in the CRM." +
          (Number(values.new_salary) ? " The new salary goes to Salary Movements, where you apply it." : "")
        : undefined,
    // Saving it again makes the CRM reopen its salary movement, also one that was applied
    locked: (r) =>
      r.status === "approved" && Number(r.new_salary)
        ? "This promotion is approved and its new salary is in Salary Movements, so it can't be changed."
        : undefined,
    deleteNote: "A salary movement made from it stays.",
    saveError: noSalaryError,
  },

  awards: {
    title: "Awards",
    description: "Awards given to employees, with the certificate and a photo.",
    noun: "award",
    permission: "manage_awards",
    fields: [
      { name: "award_type_id", label: "Award", type: "lookup", lookup: "award-types", required: true },
      { name: "date", label: "Date", type: "date", required: true, initial: { from: "today" } },
      { name: "gift", label: "Gift", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "certificate", label: "Certificate", type: "file", urlField: "certificate_url", accept: "image/jpeg,image/png,image/webp,application/pdf" },
      { name: "photo", label: "Photo", type: "file", urlField: "photo_url", accept: "image/jpeg,image/png,image/webp" },
    ],
    columns: [
      { label: "Award", cell: (r) => [nameOf(r.award_type), text(r.description)] },
      { label: "Gift", cell: (r) => [text(r.gift) || "—"] },
      { label: "Date", cell: (r) => [formatDay(r.date)] },
    ],
    deleteNote: "Its certificate and photo are deleted too.",
  },

  "salary-movements": {
    title: "Salary Movements",
    description: "Raises and other changes of salary.",
    noun: "salary movement",
    permission: "manage_salary_movements",
    fields: [
      { name: "type", label: "Type", type: "select", required: true, initial: "increment", options: movementTypes },
      { name: "effective_date", label: "Starts on", type: "date", required: true, initial: { from: "today" } },
      { name: "new_salary", label: "New salary", type: "number", required: true },
      statusField,
      { name: "reason", label: "Reason", type: "textarea" },
    ],
    columns: [
      {
        label: "New salary",
        cell: (r) => [
          formatMoney(r.new_salary),
          `Was ${formatMoney(r.previous_salary)} (${formatChange(r.previous_salary, r.new_salary)})`,
        ],
      },
      { label: "Type", cell: (r) => [movementTypes.find(({ value }) => value === r.type)?.label || text(r.type)] },
      {
        label: "Starts on",
        cell: (r) => [
          formatDay(r.effective_date),
          r.is_applied ? "Applied" : r.status === "approved" ? "Not applied yet" : undefined,
        ],
      },
    ],
    badge: approval,
    problem: (_, record, job) => (!record && job && job.base_salary == null ? noSalary : undefined),
    note: (values, today) =>
      values.status !== "approved"
        ? undefined
        : text(values.effective_date) <= today
          ? "The employee's salary changes as soon as you save."
          : "The salary does not change by itself on that day. Choose Apply in the list then.",
    locked: (r) =>
      r.is_applied
        ? "The employee already has this salary. Add a new salary movement to change it again."
        : r.source_id
          ? "This comes from a promotion, so it can't be changed here."
          : undefined,
    followUp: {
      action: "apply",
      isDue: (r, today) => r.status === "approved" && !r.is_applied && day(r.effective_date) <= today,
    },
    deleteNote: "The salary of the employee stays as it is now.",
    saveError: noSalaryError,
  },

  warnings: {
    title: "Warnings",
    description: "Warnings given to employees, with an improvement plan if there is one.",
    noun: "warning",
    permission: "manage_warnings",
    fields: [
      { name: "subject", label: "Subject", type: "text", required: true },
      { name: "warning_type", label: "Type", type: "select", required: true, options: optionsOf(["Verbal", "Written", "Final Written", "Suspension", "Other"]) },
      { name: "severity", label: "Severity", type: "select", required: true, initial: "medium", options: optionsOfBadge(severities) },
      { name: "warning_by", label: "Given by", type: "text", required: true, initial: { from: "user" } },
      { name: "warning_date", label: "Date", type: "date", required: true, initial: { from: "today" } },
      { name: "expiry_date", label: "Ends on", type: "date" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "has_improvement_plan", label: "Improvement plan", type: "check" },
      { name: "ip_goal", label: "Goal", type: "textarea", when: (values) => Boolean(values.has_improvement_plan) },
      { name: "ip_start_date", label: "Plan starts on", type: "date", when: (values) => Boolean(values.has_improvement_plan) },
      { name: "ip_end_date", label: "Plan ends on", type: "date", when: (values) => Boolean(values.has_improvement_plan) },
      { name: "document", label: "Document", type: "link" },
    ],
    columns: [
      { label: "Warning", cell: (r) => [text(r.subject), text(r.warning_type)] },
      { label: "Date", cell: (r) => [formatDay(r.warning_date), r.expiry_date ? `Ends ${formatDay(r.expiry_date)}` : undefined] },
      { label: "Given by", cell: (r) => [text(r.warning_by)] },
    ],
    badge: { field: "severity", label: "Severity", styles: severities },
    problem: (values) => {
      if (values.expiry_date && values.expiry_date < values.warning_date) return "The warning can't end before its date.";
      if (values.has_improvement_plan && values.ip_end_date && values.ip_end_date < values.ip_start_date) {
        return "The plan can't end before it starts.";
      }
    },
  },

  resignations: {
    title: "Resignations",
    description: "Employees who asked to leave.",
    noun: "resignation",
    permission: "manage_resignations",
    fields: [
      { name: "resignation_date", label: "Resigned on", type: "date", required: true, initial: { from: "today" } },
      { name: "last_working_day", label: "Last working day", type: "date", required: true },
      noticeField,
      statusField,
      { name: "reason", label: "Reason", type: "textarea" },
      { name: "description", label: "Notes", type: "textarea" },
      ...exitFields,
    ],
    columns: [
      { label: "Resigned on", cell: (r) => [formatDay(r.resignation_date)] },
      { label: "Last working day", cell: (r) => [formatDay(r.last_working_day), `${text(r.notice_period)} days' notice`] },
      { label: "Reason", cell: (r) => [text(r.reason) || "—"] },
    ],
    badge: approval,
    problem: (values) =>
      values.last_working_day && values.last_working_day < values.resignation_date
        ? "The last working day can't be before the day of resigning."
        : exitProblem(values),
    note: exitNote,
    followUp: deactivateFrom("last_working_day"),
  },

  terminations: {
    title: "Terminations",
    description: "Employees whose job was ended by the company, or ended for another reason.",
    noun: "termination",
    permission: "manage_terminations",
    fields: [
      { name: "termination_type", label: "Type", type: "select", required: true, options: optionsOf(["Resignation", "Layoff", "Misconduct", "End of Contract", "Retirement", "Death", "Other"]) },
      noticeField,
      { name: "notice_date", label: "Told on", type: "date" },
      { name: "termination_date", label: "Last day", type: "date", required: true, initial: { from: "today" } },
      statusField,
      { name: "reason", label: "Reason", type: "textarea" },
      { name: "description", label: "Notes", type: "textarea" },
      ...exitFields,
    ],
    columns: [
      { label: "Type", cell: (r) => [text(r.termination_type)] },
      { label: "Last day", cell: (r) => [formatDay(r.termination_date), `${text(r.notice_period)} days' notice`] },
      { label: "Reason", cell: (r) => [text(r.reason) || "—"] },
    ],
    badge: approval,
    problem: (values) =>
      values.notice_date && values.notice_date > values.termination_date
        ? "The employee can't be told after the last day."
        : exitProblem(values),
    note: exitNote,
    followUp: deactivateFrom("termination_date"),
  },
} satisfies Record<string, RecordType>;

export type RecordSlug = keyof typeof recordTypes;

export const isRecordSlug = (slug: string): slug is RecordSlug => Object.hasOwn(recordTypes, slug);

export const getRecordType = (slug: RecordSlug): RecordType => recordTypes[slug];

export const isShown = (field: RecordField, values: RecordValues) => !field.when || field.when(values);

export function initialValues(
  { fields }: RecordType,
  record: EmployeeRecord | null,
  from: { today: string; user: string }
): RecordValues {
  return Object.fromEntries(
    fields.map(({ name, type, initial = "" }) => {
      const value = record?.[name];
      if (type === "check") return [name, Boolean(value)];
      if (!record) return [name, typeof initial === "string" ? initial : from[initial.from]];
      if (type === "date") return [name, day(value)];
      if (type === "number") return [name, value == null ? "" : String(Number(value))];
      return [name, text(value)];
    })
  );
}

export const isComplete = ({ fields }: RecordType, values: RecordValues) =>
  fields.every((field) => !field.required || !isShown(field, values) || text(values[field.name]).trim() !== "");

export function toPayload({ fields }: RecordType, values: RecordValues, record: EmployeeRecord | null): RecordPayload {
  const payload: RecordPayload = {};
  for (const field of fields) {
    const value = values[field.name];
    if (field.type === "link") continue;
    // Without the current file, the CRM forgets it
    if (field.type === "file") payload[field.name] = text(record?.[field.name]) || null;
    else if (typeof value === "boolean") payload[field.name] = value;
    else if (!isShown(field, values) || !value.trim()) payload[field.name] = null;
    else payload[field.name] = field.type === "number" || field.type === "lookup" ? Number(value) : value.trim();
  }
  return payload;
}

/** The CRM sends a full address, or a path on its own server. */
export function fileUrl(value: unknown) {
  const path = text(value);
  if (!path) return undefined;
  const base = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
  const isAddress = path.startsWith("/") || /^[a-z]+:/i.test(path);
  const url = new URL(isAddress ? path : `/storage/${path}`, base);
  // The CRM sends this address for a PDF, but it asks for a login on the CRM. The file itself is in /storage.
  const stored = url.pathname === "/media/preview" && url.searchParams.get("path");
  if (stored) {
    url.pathname = `/storage/${stored.replace(/^\/?(storage\/)?/, "")}`;
    url.search = "";
  }
  return url.protocol === "http:" || url.protocol === "https:" ? url.href : undefined;
}
