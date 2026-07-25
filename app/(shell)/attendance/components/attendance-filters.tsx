"use client";

import React from "react";
import { DateRange } from "react-day-picker";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { AttendanceFilterParams } from "../types";

interface AttendanceFiltersProps {
  filters: AttendanceFilterParams;
  onFilterChange: (key: keyof AttendanceFilterParams, value: any) => void;
  dateRange?: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
  onClearFilters: () => void;
  branches?: Array<{ id: number | string; name: string }>;
  departments?: Array<{ id: number | string; name: string }>;
}

export function AttendanceFilters({
  filters,
  onFilterChange,
  dateRange,
  onDateRangeChange,
  onClearFilters,
  branches = [],
  departments = [],
}: AttendanceFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.branch_id ||
      filters.department_id ||
      filters.in_status ||
      filters.out_status ||
      filters.start_date ||
      filters.end_date ||
      dateRange?.from
  );

  const branchOptions = [
    { value: "", label: "All Branches" },
    ...branches.map((b) => ({ value: String(b.id), label: b.name })),
  ];

  const departmentOptions = [
    { value: "", label: "All Departments" },
    ...departments.map((d) => ({ value: String(d.id), label: d.name })),
  ];

  const inStatusOptions = [
    { value: "", label: "All In Statuses" },
    { value: "on_time", label: "On Time" },
    { value: "late", label: "Late" },
    { value: "warning", label: "Warning" },
  ];

  const outStatusOptions = [
    { value: "", label: "All Out Statuses" },
    { value: "on_time", label: "On Time" },
    { value: "early_departure", label: "Early Departure" },
    { value: "stay_late", label: "Stay Late" },
  ];

  return (
    <div className="space-y-3">
      <TableFilters
        search={filters.search}
        onSearchChange={(val) => onFilterChange("search", val)}
        searchPlaceholder="Search by employee name or ID..."
        hasActiveFilters={hasActiveFilters}
        onClearFilters={onClearFilters}
        perPage={filters.per_page}
        onPerPageChange={(val) => onFilterChange("per_page", val)}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Branch Select */}
          {branches.length > 0 && (
            <div className="w-40">
              <SearchableSelect
                options={branchOptions}
                value={filters.branch_id || ""}
                onChange={(val) => onFilterChange("branch_id", val)}
                placeholder="Branch"
              />
            </div>
          )}

          {/* Department Select */}
          {departments.length > 0 && (
            <div className="w-40">
              <SearchableSelect
                options={departmentOptions}
                value={filters.department_id || ""}
                onChange={(val) => onFilterChange("department_id", val)}
                placeholder="Department"
              />
            </div>
          )}

          {/* Clock In Status */}
          <div className="w-40">
            <SearchableSelect
              options={inStatusOptions}
              value={filters.in_status || ""}
              onChange={(val) => onFilterChange("in_status", val)}
              placeholder="In Status"
            />
          </div>

          {/* Clock Out Status */}
          <div className="w-40">
            <SearchableSelect
              options={outStatusOptions}
              value={filters.out_status || ""}
              onChange={(val) => onFilterChange("out_status", val)}
              placeholder="Out Status"
            />
          </div>

          {/* Date Range Picker */}
          <div className="w-64">
            <DateRangePicker
              value={dateRange}
              onChange={onDateRangeChange}
              placeholder="Select date range"
              showClear={true}
            />
          </div>
        </div>
      </TableFilters>
    </div>
  );
}
