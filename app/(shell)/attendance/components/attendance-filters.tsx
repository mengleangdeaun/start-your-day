"use client";

import React from "react";
import { DateRange } from "react-day-picker";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { inStatusOptions, outStatusOptions } from "../types";

export const emptyFilters = {
  search: "",
  employee_id: "",
  branch_id: "",
  department_id: "",
  in_status: "",
  out_status: "",
};

export type AttendanceFilterValues = typeof emptyFilters;

interface AttendanceFiltersProps {
  filters: AttendanceFilterValues;
  onFilterChange: (change: Partial<AttendanceFilterValues>) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  perPage: number;
  onPerPageChange: (perPage: number) => void;
  branches: { id: number | string; name: string }[];
  departments: { id: number | string; name: string }[];
}

const toOptions = (items: { id: number | string; name: string }[]) =>
  items.map((item) => ({ value: String(item.id), label: item.name }));

export function AttendanceFilters({
  filters,
  onFilterChange,
  dateRange,
  onDateRangeChange,
  hasActiveFilters,
  onClearFilters,
  perPage,
  onPerPageChange,
  branches,
  departments,
}: AttendanceFiltersProps) {
  return (
    <TableFilters
      search={filters.search}
      onSearchChange={(search) => onFilterChange({ search })}
      searchPlaceholder="Search name or ID..."
      hasActiveFilters={hasActiveFilters}
      onClearFilters={onClearFilters}
      perPage={perPage}
      onPerPageChange={onPerPageChange}
    >
      <EmployeeFilter
        value={filters.employee_id}
        onChange={(employee_id) => onFilterChange({ employee_id })}
      />
      {/* No clear button: the list always has dates, so it never asks for every record */}
      <DateRangePicker
        value={dateRange}
        onChange={onDateRangeChange}
        showClear={false}
        className="w-64"
      />
      {branches.length > 0 && (
        <div className="w-40">
          <SearchableSelect
            options={[{ value: "", label: "All branches" }, ...toOptions(branches)]}
            value={filters.branch_id}
            onChange={(branch_id) => onFilterChange({ branch_id })}
            placeholder="All branches"
          />
        </div>
      )}
      {departments.length > 0 && (
        <div className="w-44">
          <SearchableSelect
            options={[{ value: "", label: "All departments" }, ...toOptions(departments)]}
            value={filters.department_id}
            onChange={(department_id) => onFilterChange({ department_id })}
            placeholder="All departments"
          />
        </div>
      )}
      <div className="w-44">
        <SearchableSelect
          options={[{ value: "", label: "Any clock-in" }, ...inStatusOptions]}
          value={filters.in_status}
          onChange={(in_status) => onFilterChange({ in_status })}
          placeholder="Any clock-in"
        />
      </div>
      <div className="w-44">
        <SearchableSelect
          options={[{ value: "", label: "Any clock-out" }, ...outStatusOptions]}
          value={filters.out_status}
          onChange={(out_status) => onFilterChange({ out_status })}
          placeholder="Any clock-out"
        />
      </div>
    </TableFilters>
  );
}
