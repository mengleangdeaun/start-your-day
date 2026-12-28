"use client";

import React, { useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths, startOfYear, endOfYear, isSameDay } from "date-fns";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PageHeaderComposed } from "@/components/page-header";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { SearchableSelect } from "@/components/shared/searchable-select";

interface HrDashboardHeaderProps {
  dateRange: DateRange | undefined;
  setDateRange: (val: DateRange | undefined) => void;
  branchId: string;
  setBranchId: (val: string) => void;
  departmentId: string;
  setDepartmentId: (val: string) => void;
  branches: any[];
  departments: any[];
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function HrDashboardHeader({
  dateRange,
  setDateRange,
  branchId,
  setBranchId,
  departmentId,
  setDepartmentId,
  branches = [],
  departments = [],
  onRefresh,
  isRefreshing,
}: HrDashboardHeaderProps) {
  const now = new Date();
  const lastMonth = subMonths(now, 1);
  const periods = [
    { label: format(now, "MMMM yyyy"), from: startOfMonth(now), to: endOfMonth(now) },
    { label: "Last month", from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) },
    { label: "This year", from: startOfYear(now), to: endOfYear(now) },
  ];

  const branchOptions = useMemo(
    () => [
      { value: "all", label: "All Branches" },
      ...branches.map((b) => ({ value: String(b.id), label: b.name })),
    ],
    [branches]
  );

  const departmentOptions = useMemo(
    () => [
      { value: "all", label: "All Departments" },
      ...departments.map((d) => ({ value: String(d.id), label: d.name })),
    ],
    [departments]
  );

  return (
    <div>
      <PageHeaderComposed
        title="HR & Recruitment Dashboard"
        description="Headcount, the recruitment pipeline, upcoming interviews and recent applications."
        className="mb-5"
        actions={
          <Button variant="outline" onClick={onRefresh} disabled={isRefreshing}>
            <RefreshCw className={cn(isRefreshing && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Period"
          className="flex h-9 w-full rounded-lg bg-secondary p-1 sm:w-auto pointer-coarse:h-11"
        >
          {periods.map(({ label, from, to }) => {
            const isActive =
              !!dateRange?.from &&
              !!dateRange.to &&
              isSameDay(dateRange.from, from) &&
              isSameDay(dateRange.to, to);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setDateRange({ from, to })}
                className="flex-1 rounded-sm px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-120 hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground dark:aria-pressed:bg-secondary-hover"
              >
                {label}
              </button>
            );
          })}
        </div>

        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          align="start"
          placeholder="Select date range"
          className="w-full sm:w-72"
        />

        <div className="min-w-40 flex-1 sm:max-w-48">
          <SearchableSelect
            options={branchOptions}
            value={branchId}
            onChange={(val) => setBranchId(val || "all")}
            placeholder="All Branches"
            searchPlaceholder="Search branch..."
            allowClear={false}
          />
        </div>

        <div className="min-w-40 flex-1 sm:max-w-48">
          <SearchableSelect
            options={departmentOptions}
            value={departmentId}
            onChange={(val) => setDepartmentId(val || "all")}
            placeholder="All Departments"
            searchPlaceholder="Search department..."
            allowClear={false}
          />
        </div>
      </div>
    </div>
  );
}
