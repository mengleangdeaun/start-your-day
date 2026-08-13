"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RefreshCcw, Download } from "lucide-react";
import { toast } from "sonner";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import { PaginationPages } from "@/components/shared/pagination-pages";

import { ActivityTable } from "./components/activity-table";
import { ActivityFilters } from "./components/activity-filters";
import { ActivityReviewModal } from "./components/activity-review-modal";

import {
  getHrActivitiesAction,
  updateHrActivityStatusAction,
  deleteHrActivityAction,
  exportHrActivitiesAction,
} from "@/app/actions/activity-actions";
import { getBranchesAction } from "@/app/actions/talent-actions";
import { HrActivity, ActivityStatus } from "./types";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";

export default function ActivityPage() {
  return (
    <PermissionGuard permission="view_hr_activity_log">
      <ActivityContent />
    </PermissionGuard>
  );
}

function ActivityContent() {
  const { hasPermission } = useAuth();

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Activity" },
  ]);

  const queryClient = useQueryClient();

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Derived date string bounds
  const dateFrom = dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : "";
  const dateTo = dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : "";

  // Dialog Overlay Control States
  const [selectedActivity, setSelectedActivity] = useState<HrActivity | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<HrActivity | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Query: HR Activities
  const {
    data: activitiesResult,
    isLoading: isActivitiesLoading,
    isFetching: isActivitiesFetching,
    refetch,
  } = useQuery({
    queryKey: [
      "hr-activities",
      search,
      branchFilter,
      statusFilter,
      dateFrom,
      dateTo,
      page,
      perPage,
    ],
    queryFn: async () => {
      const res = await getHrActivitiesAction({
        search,
        branch_id: branchFilter,
        status: statusFilter,
        date_from: dateFrom,
        date_to: dateTo,
        page,
        per_page: perPage,
        sort_by: "submitted_at",
        sort_dir: "desc",
      });
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  // Query: Branches
  const { data: branches = [] } = useQuery({
    queryKey: ["branches"],
    queryFn: async () => {
      const res = await getBranchesAction();
      if (!res.success) return [];
      return res.data || [];
    },
  });

  const activities = activitiesResult?.data || [];
  const meta = activitiesResult?.meta || { current_page: 1, last_page: 1, total: 0 };

  // Mutation: Update Status & Note
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: number; status: ActivityStatus; adminNote: string }) => {
      const res = await updateHrActivityStatusAction(id, { status, admin_note: adminNote });
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hr-activities"] });
      toast.success("Activity status updated successfully!");
      setIsReviewOpen(false);
      setSelectedActivity(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update activity status");
    },
  });

  // Mutation: Delete Activity Record
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteHrActivityAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hr-activities"] });
      toast.success("Activity log deleted successfully!");
      setDeleteOpen(false);
      setActivityToDelete(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete activity log");
    },
  });

  // Handlers
  const handleOpenReview = (activity: HrActivity) => {
    setSelectedActivity(activity);
    setIsReviewOpen(true);
  };

  const handleOpenDelete = (activity: HrActivity) => {
    setActivityToDelete(activity);
    setDeleteOpen(true);
  };

  const handleSaveStatus = (id: number, status: ActivityStatus, adminNote: string) => {
    updateStatusMutation.mutate({ id, status, adminNote });
  };

  const handleDeleteConfirm = () => {
    if (activityToDelete) {
      deleteMutation.mutate(activityToDelete.id);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setBranchFilter("");
    setStatusFilter("");
    setDateRange(undefined);
    setPage(1);
  };

  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);
    setPage(1);
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const res = await exportHrActivitiesAction({
        search,
        branch_id: branchFilter,
        status: statusFilter,
        date_from: dateFrom,
        date_to: dateTo,
      });
      if (res.success && res.csvText) {
        const blob = new Blob([res.csvText], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `hr_activity_log_${new Date().toISOString().split("T")[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        toast.success("Activity logs exported successfully!");
      } else {
        toast.error(res.error || "Failed to export CSV");
      }
    } catch (err) {
      toast.error("Error exporting file");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Activity Logs"
        description="Monitor field employee activity submissions, proof photos, geolocation, and status reviews."
        actions={
          <>
            <Button variant="outline" onClick={handleExportCSV} disabled={isExporting}>
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
            <Button variant="outline" onClick={() => refetch()} disabled={isActivitiesFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isActivitiesFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        {/* Table Filters Component */}
        <ActivityFilters
          filters={{
            search,
            branch_id: branchFilter,
            status: statusFilter,
            date_from: dateFrom,
            date_to: dateTo,
            per_page: perPage,
          }}
          onFilterChange={(key, val) => {
            if (key === "search") setSearch(val);
            if (key === "branch_id") setBranchFilter(val);
            if (key === "status") setStatusFilter(val);
            if (key === "per_page") setPerPage(val);
            setPage(1);
          }}
          dateRange={dateRange}
          onDateRangeChange={handleDateRangeChange}
          onClearFilters={handleClearFilters}
          branches={branches}
        />

        {/* Data Table */}
        <ActivityTable
          activities={activities}
          isLoading={isActivitiesLoading}
          isFetching={isActivitiesFetching}
          onReview={handleOpenReview}
          onDelete={handleOpenDelete}
        />

        {/* Unified Pagination Block */}
        {meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10 mt-4">
            <span className="text-xs text-muted-foreground">
              Showing page <strong className="text-foreground">{meta.current_page}</strong> of <strong className="text-foreground">{meta.last_page}</strong> ({meta.total || 0} activities total)
            </span>
            <Pagination className="w-fit mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={meta.current_page === 1}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
                <PaginationPages
                  currentPage={meta.current_page}
                  lastPage={meta.last_page}
                  onPageChange={setPage}
                />
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                    disabled={meta.current_page === meta.last_page}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* Review Modal */}
      <ActivityReviewModal
        activity={selectedActivity}
        open={isReviewOpen}
        onOpenChange={setIsReviewOpen}
        onSaveStatus={handleSaveStatus}
        isSaving={updateStatusMutation.isPending}
      />

      {/* Delete Modal */}
      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Activity Log"
        itemName={activityToDelete ? `${activityToDelete.employee?.full_name} (${activityToDelete.activity_type || "Activity"})` : undefined}
        description={
          <>
            Are you sure you want to delete activity log for{" "}
            <strong className="text-foreground">"{activityToDelete?.employee?.full_name}"</strong>? 
            This action will purge all associated photo files and cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Activity"
      />
    </div>
  );
}
