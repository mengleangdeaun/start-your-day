"use client";

import React from "react";
import { DateRange } from "react-day-picker";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { activityStatusOptions } from "../types";

export const emptyFilters = { search: "", employee_id: "", branch_id: "", status: "" };

export type ActivityFilterValues = typeof emptyFilters;

interface ActivityFiltersProps {
  filters: ActivityFilterValues;
  onFilterChange: (change: Partial<ActivityFilterValues>) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  perPage: number;
  onPerPageChange: (perPage: number) => void;
  branches: { id: number | string; name: string }[];
}

export function ActivityFilters({
  filters,
  onFilterChange,
  dateRange,
  onDateRangeChange,
  hasActiveFilters,
  onClearFilters,
  perPage,
  onPerPageChange,
  branches,
}: ActivityFiltersProps) {
  return (
    <TableFilters
      search={filters.search}
      onSearchChange={(search) => onFilterChange({ search })}
      searchPlaceholder="Search by employee name or ID..."
      hasActiveFilters={hasActiveFilters}
      onClearFilters={onClearFilters}
      perPage={perPage}
      onPerPageChange={onPerPageChange}
    >
      <EmployeeFilter
        value={filters.employee_id}
        onChange={(employee_id) => onFilterChange({ employee_id })}
      />
      {/* No clear button: the list always has dates, so it never asks for every activity */}
      <DateRangePicker
        value={dateRange}
        onChange={onDateRangeChange}
        showClear={false}
        className="w-64"
      />
      {branches.length > 0 && (
        <div className="w-40">
          <SearchableSelect
            options={[
              { value: "", label: "All branches" },
              ...branches.map((b) => ({ value: String(b.id), label: b.name })),
            ]}
            value={filters.branch_id}
            onChange={(branch_id) => onFilterChange({ branch_id })}
            placeholder="All branches"
          />
        </div>
      )}
      <div className="w-40">
        <SearchableSelect
          options={[{ value: "", label: "All statuses" }, ...activityStatusOptions]}
          value={filters.status}
          onChange={(status) => onFilterChange({ status })}
          placeholder="All statuses"
        />
      </div>
    </TableFilters>
  );
}
