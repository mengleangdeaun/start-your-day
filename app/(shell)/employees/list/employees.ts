export interface EmployeeRow {
  ulid: string;
  full_name: string;
  employee_id: string;
  profile_image_url: string | null;
  designation: string;
  department: string;
  branch: string;
  phone: string;
  email: string;
  date_of_joining: string | null;
  is_active: boolean;
}

export const employeePermissions = ["view_employees", "manage_employees"];

export const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "all", label: "Any status" },
];

export const sortOptions = [
  { value: "full_name asc", label: "Name A–Z" },
  { value: "full_name desc", label: "Name Z–A" },
  { value: "employee_id asc", label: "Employee ID" },
  { value: "created_at desc", label: "Newest first" },
  { value: "branch asc", label: "Branch" },
  { value: "department asc", label: "Department" },
];

export interface EmployeeFilters {
  search: string;
  branch: string;
  department: string;
  status: string;
  sort: string;
}

/** The filters in the address of the page. People can change an address, so odd values become the usual ones. */
export function readFilters(params: Pick<URLSearchParams, "get">) {
  const read = (key: string, isFine: (value: string) => boolean, usual: string) => {
    const value = params.get(key) ?? "";
    return isFine(value) ? value : usual;
  };
  const isId = (value: string) => /^\d+$/.test(value);
  const isOneOf = (options: { value: string }[]) => (value: string) => options.some((option) => option.value === value);

  const filters: EmployeeFilters = {
    search: params.get("search") ?? "",
    branch: read("branch", isId, ""),
    department: read("department", isId, ""),
    status: read("status", isOneOf(statusOptions), statusOptions[0].value),
    sort: read("sort", isOneOf(sortOptions), sortOptions[0].value),
  };
  return {
    filters,
    page: Number(read("page", (value) => /^[1-9]\d{0,5}$/.test(value), "1")),
    perPage: Number(read("rows", (value) => ["10", "20", "50", "100"].includes(value), "10")),
  };
}

/** The same filters, as the CRM wants them */
export function toCrmFilters({ search, branch, department, status, sort }: EmployeeFilters) {
  const [sort_by, sort_direction] = sort.split(" ");
  return {
    search,
    branch_id: branch,
    department_id: department,
    // Without it the CRM gives both
    is_active: { active: "1", inactive: "0" }[status],
    sort_by,
    sort_direction,
  };
}

/** Everyone who may view employees sees this. Pay, bank and tax details and documents are only in the form. */
export interface EmployeeDetails extends EmployeeRow {
  id: number;
  manager: string;
  employment_type: string;
  working_shift: string;
  attendance_policy: string;
  address: string;
  gender: string;
  date_of_birth: string | null;
  emergency_name: string;
  emergency_relationship: string;
  emergency_phone: string;
}

export const employmentTypes: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  intern: "Intern",
  freelance: "Freelance",
};

export const genders: Record<string, string> = { male: "Male", female: "Female", other: "Other" };
