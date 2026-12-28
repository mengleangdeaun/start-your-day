"use client";

import React, { useState, useMemo } from "react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { DateRange } from "react-day-picker";
import { Alert } from "@/components/ui/alert";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { HrDashboardHeader } from "./components/hr-dashboard-header";
import { HrDashboardStats } from "./components/hr-dashboard-stats";
import { CandidateStatusBreakdown } from "./components/candidate-status-breakdown";
import { RecentActivityWidget } from "./components/recent-activity-widget";
import { useHrDashboard, useBranchesCompact, useDepartmentsCompact } from "./hooks/use-hr-dashboard";

export default function DashboardPage() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Dashboard" },
  ]);

  const now = new Date();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(now),
    to: endOfMonth(now),
  });

  const [branchId, setBranchId] = useState<string>("all");
  const [departmentId, setDepartmentId] = useState<string>("all");

  const { data: branches = [] } = useBranchesCompact();
  const { data: departments = [] } = useDepartmentsCompact();

  const apiFilters = useMemo(
    () => ({
      start_date: dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : undefined,
      end_date: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : undefined,
      branch_id: branchId !== "all" ? branchId : undefined,
      department_id: departmentId !== "all" ? departmentId : undefined,
    }),
    [dateRange, branchId, departmentId]
  );

  const { data, isLoading, isError, isRefetching, refetch } = useHrDashboard(apiFilters);

  const summary = data?.summary || {
    total_employees: 0,
    active_employees: 0,
    total_candidates: 0,
    total_job_postings: 0,
    active_job_postings: 0,
    total_interviews: 0,
  };

  const candidateBreakdown = data?.candidate_breakdown || {
    applied: 0,
    test_in_progress: 0,
    test_completed: 0,
    interviewing: 0,
    shortlisted: 0,
    rejected: 0,
    hired: 0,
  };

  const upcomingInterviews = data?.upcoming_interviews || [];
  const recentCandidates = data?.recent_candidates || [];

  return (
    <div className="space-y-4">
      <HrDashboardHeader
        dateRange={dateRange}
        setDateRange={setDateRange}
        branchId={branchId}
        setBranchId={setBranchId}
        departmentId={departmentId}
        setDepartmentId={setDepartmentId}
        branches={branches}
        departments={departments}
        onRefresh={() => refetch()}
        isRefreshing={isRefetching}
      />

      {isError && (
        <Alert variant="destructive">
          The dashboard could not be loaded. Check your connection, then choose Refresh.
        </Alert>
      )}

      {/* Without data the numbers would all read 0, which looks like a real result. */}
      {(data || isLoading) && (
        <>
          <HrDashboardStats summary={summary} isLoading={isLoading} />
          <CandidateStatusBreakdown
            breakdown={candidateBreakdown}
            totalCandidates={summary.total_candidates}
            isLoading={isLoading}
          />
          <RecentActivityWidget
            upcomingInterviews={upcomingInterviews}
            recentCandidates={recentCandidates}
            isLoading={isLoading}
          />
        </>
      )}
    </div>
  );
}
