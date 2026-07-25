"use client";

import React, { useMemo } from "react";
import { RefreshCw, Filter } from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths, startOfYear, endOfYear, isSameDay } from "date-fns";
import { DateRange } from "react-day-picker";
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
  const currentMonthLabel = format(now, "MMMM yyyy");

  const setThisMonth = () => {
    setDateRange({
      from: startOfMonth(now),
      to: endOfMonth(now),
    });
  };

  const setLastMonth = () => {
    const prev = subMonths(now, 1);
    setDateRange({
      from: startOfMonth(prev),
      to: endOfMonth(prev),
    });
  };

  const setThisYear = () => {
    setDateRange({
      from: startOfYear(now),
      to: endOfYear(now),
    });
  };

  const isThisMonthActive = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return false;
    return (
      isSameDay(dateRange.from, startOfMonth(now)) &&
      isSameDay(dateRange.to, endOfMonth(now))
    );
  }, [dateRange, now]);

  const isLastMonthActive = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return false;
    const prev = subMonths(now, 1);
    return (
      isSameDay(dateRange.from, startOfMonth(prev)) &&
      isSameDay(dateRange.to, endOfMonth(prev))
    );
  }, [dateRange, now]);

  const isThisYearActive = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return false;
    return (
      isSameDay(dateRange.from, startOfYear(now)) &&
      isSameDay(dateRange.to, endOfYear(now))
    );
  }, [dateRange, now]);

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
    <div className="space-y-4">
      {/* Top Page Header */}
      <PageHeaderComposed
        title="HR & Recruitment Dashboard"
        description="Real-time analytics for workforce headcounts, recruitment pipeline, upcoming interviews, and recent applications."
        actions={
          <Button
            variant="outline"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="gap-2 h-9 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
            Refresh
          </Button>
        }
      />

      {/* Filter Control Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 bg-card p-4 border">
        {/* Quick Date Presets & Shared DateRangePicker */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1.25 border dark:bg-input/30 dark:hover:bg-input/50 text-xs font-medium w-fit">
            <button
              type="button"
              onClick={setThisMonth}
              className={`px-3 py-1 transition-all cursor-pointer  ${
                isThisMonthActive
                  ? "bg-primary text-white font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {currentMonthLabel} (Current)
            </button>
            <button
              type="button"
              onClick={setLastMonth}
              className={`px-3 py-1 transition-all cursor-pointer ${
                isLastMonthActive
                  ? "bg-primary text-white font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Last Month
            </button>
            <button
              type="button"
              onClick={setThisYear}
              className={`px-3 py-1 transition-all cursor-pointer  ${
                isThisYearActive
                  ? "bg-primary text-white font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              This Year
            </button>
          </div>

          {/* Shared Date Range Picker Component */}
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            align="start"
            placeholder="Select date range"
            className="w-65"
          />
        </div>

        {/* Dropdown Searchable Select Filters (Branch & Department) */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">Scope:</span>
          </div>

          {/* Branch Searchable Select */}
          <div className="w-[180px]">
            <SearchableSelect
              options={branchOptions}
              value={branchId}
              onChange={(val) => setBranchId(val || "all")}
              placeholder="All Branches"
              searchPlaceholder="Search branch..."
              allowClear={false}
            />
          </div>

          {/* Department Searchable Select */}
          <div className="w-[190px]">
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
    </div>
  );
}
