import React from "react";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { Department, resourceTypeOptions } from "../types";

export const emptyFilters = { search: "", resource_type: "", department_id: "", status: "" };

export type TrainingFilterValues = typeof emptyFilters;

interface TrainingFiltersProps {
  filters: TrainingFilterValues;
  onFilterChange: (change: Partial<TrainingFilterValues>) => void;
  onClearFilters: () => void;
  perPage: number;
  onPerPageChange: (perPage: number) => void;
  departments: Department[];
}

export function TrainingFilters({
  filters,
  onFilterChange,
  onClearFilters,
  perPage,
  onPerPageChange,
  departments,
}: TrainingFiltersProps) {
  return (
    <TableFilters
      search={filters.search}
      onSearchChange={(search) => onFilterChange({ search })}
      searchPlaceholder="Search by title or description..."
      hasActiveFilters={Object.values(filters).some(Boolean)}
      onClearFilters={onClearFilters}
      perPage={perPage}
      onPerPageChange={onPerPageChange}
    >
      <div className="w-40">
        <SearchableSelect
          options={[{ value: "", label: "All types" }, ...resourceTypeOptions]}
          value={filters.resource_type}
          onChange={(resource_type) => onFilterChange({ resource_type })}
          placeholder="All types"
        />
      </div>
      {departments.length > 0 && (
        <div className="w-44">
          <SearchableSelect
            options={[
              { value: "", label: "All departments" },
              ...departments.map((d) => ({ value: String(d.id), label: d.name })),
            ]}
            value={filters.department_id}
            onChange={(department_id) => onFilterChange({ department_id })}
            placeholder="All departments"
          />
        </div>
      )}
      <div className="w-40">
        <SearchableSelect
          options={[
            { value: "", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
          value={filters.status}
          onChange={(status) => onFilterChange({ status })}
          placeholder="All statuses"
        />
      </div>
    </TableFilters>
  );
}
