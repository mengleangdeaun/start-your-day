"use client";

import React from "react";
import { DateRange } from "react-day-picker";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { HrActivityFilterParams } from "../types";

interface ActivityFiltersProps {
  filters: HrActivityFilterParams;
  onFilterChange: (key: keyof HrActivityFilterParams, value: any) => void;
  dateRange?: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
  onClearFilters: () => void;
  branches?: Array<{ id: number | string; name: string }>;
}

export function ActivityFilters({
  filters,
  onFilterChange,
  dateRange,
  onDateRangeChange,
  onClearFilters,
  branches = [],
}: ActivityFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.branch_id ||
      filters.status ||
      filters.date_from ||
      filters.date_to ||
      dateRange?.from
  );

  const branchOptions = [
    { value: "", label: "All Branches" },
    ...branches.map((b) => ({ value: String(b.id), label: b.name })),
  ];

  const statusOptions = [
    { value: "", label: "All Statuses" },
    { value: "submitted", label: "Submitted" },
    { value: "reviewed", label: "Reviewed" },
    { value: "flagged", label: "Flagged" },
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

          {/* Review Status Select */}
          <div className="w-40">
            <SearchableSelect
              options={statusOptions}
              value={filters.status || ""}
              onChange={(val) => onFilterChange("status", val)}
              placeholder="Status"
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
