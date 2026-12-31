export interface BranchEmployee {
  ulid: string;
  full_name: string;
  employee_id: string;
  profile_image_url: string | null;
  designation: string;
  department: string;
  is_technician: boolean;
  is_qc_person: boolean;
  is_active: boolean;
  /** "2026-12-31" */
  changed_on: string;
}

export const switches = [
  { field: "is_technician", label: "Technician", on: "is now a technician", off: "is no longer a technician" },
  { field: "is_qc_person", label: "QC person", on: "is now a QC person", off: "is no longer a QC person" },
  { field: "is_active", label: "Active", on: "is active again", off: "is no longer active" },
] as const;

export type SwitchField = (typeof switches)[number]["field"];
export type SwitchChange = Partial<Record<SwitchField, boolean>>;

export const roleOptions = [
  { value: "", label: "Everyone" },
  { value: "is_technician", label: "Technicians" },
  { value: "is_qc_person", label: "QC people" },
];

/** Only the switches of this page: the CRM would also change "top management" at the same address. */
export function readChange(change: Record<string, unknown>): SwitchChange {
  const known = switches.filter(({ field }) => typeof change[field] === "boolean");
  return Object.fromEntries(known.map(({ field }) => [field, change[field]]));
}

export function findEmployees(employees: BranchEmployee[], search: string, role: string) {
  const term = search.trim().toLowerCase();
  return employees.filter(
    (employee) =>
      (!role || employee[role as SwitchField]) &&
      [employee.full_name, employee.employee_id, employee.designation].some((text) => text.toLowerCase().includes(term))
  );
}
