"use client";

import { useChoices } from "@/components/shared/choice-field";
import { SearchableSelect } from "@/components/shared/searchable-select";

interface EmployeeFilterProps {
  value: string;
  onChange: (value: string) => void;
  /** What the CRM wants on this page. Nearly always the id. */
  by?: "id" | "ulid";
}

/** Shows the rows of one employee. Goes first in TableFilters. People who left are not in this list. */
export function EmployeeFilter({ value, onChange, by = "id" }: EmployeeFilterProps) {
  const { data, error } = useChoices("employees");
  return (
    <EmployeeSelect
      options={(data ?? []).map((employee) => ({ value: String(employee[by]), label: employee.name }))}
      value={value}
      onChange={onChange}
      emptyMessage={error ? error.message : data ? undefined : "Loading..."}
    />
  );
}

/** The same filter for a page that already has its employees */
export function EmployeeSelect({
  options,
  ...props
}: Omit<EmployeeFilterProps, "by"> & { options: { value: string; label: string }[]; emptyMessage?: string }) {
  return (
    <div className="w-56">
      <SearchableSelect
        // Without employees, the open list says why
        options={options.length ? [{ value: "", label: "All employees" }, ...options] : []}
        placeholder="All employees"
        searchPlaceholder="Search name or ID..."
        {...props}
      />
    </div>
  );
}
