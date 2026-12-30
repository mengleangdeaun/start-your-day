"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { downloadCsv } from "@/lib/download-csv";
import { getThisMonth, getToday } from "@/lib/today";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TablePagination } from "@/components/shared/table-pagination";

import { ActivityTable } from "./components/activity-table";
import { ActivityFilters, emptyFilters } from "./components/activity-filters";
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

export default function ActivityPage() {
  return (
    <PermissionGuard permission="view_hr_activity_log">
      <ActivityContent />
    </PermissionGuard>
  );
}

const formatDay = (date: Date) => format(date, "yyyy-MM-dd");

function ActivityContent() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Activity" },
  ]);

  const queryClient = useQueryClient();

  // Filters & Pagination State
  const [filters, setFilters] = useState(emptyFilters);
  const [pickedDates, setPickedDates] = useState<DateRange>();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Always set: without dates the CRM counts, and exports, every activity there is
  // One employee has few rows a day, so choosing one starts with this month
  const dateRange = pickedDates ?? (filters.employee_id ? getThisMonth() : getToday());
  const today = formatDay(getToday().from);
  const date_from = dateRange.from ? formatDay(dateRange.from) : today;
  const date_to = dateRange.to ? formatDay(dateRange.to) : date_from;
  const query = { ...filters, date_from, date_to };

  const hasActiveFilters =
    Object.values(filters).some(Boolean) || Boolean(pickedDates);

  // Dialog States
  const [selectedActivity, setSelectedActivity] = useState<HrActivity | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["hr-activities", query, page, perPage],
    queryFn: async () => {
      const res = await getHrActivitiesAction({
        ...query,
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

  const meta = data?.meta || { current_page: 1, last_page: 1, total: 0 };

  // Mutation: Update Status & Note
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: number; status: ActivityStatus; adminNote: string }) => {
      const res = await updateHrActivityStatusAction(id, { status, admin_note: adminNote });
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hr-activities"] });
      toast.success("Review saved");
      setIsReviewOpen(false);
    },
    onError: (err) => {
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
      toast.success("Activity deleted");
      setDeleteOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to delete activity log");
    },
  });

  // Handlers
  const handleOpenReview = (activity: HrActivity) => {
    setSelectedActivity(activity);
    setIsReviewOpen(true);
  };

  const handleOpenDelete = (activity: HrActivity) => {
    setSelectedActivity(activity);
    setDeleteOpen(true);
  };

  const handleClearFilters = () => {
    setFilters(emptyFilters);
    setPickedDates(undefined);
    setPage(1);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await exportHrActivitiesAction(query);
      if (res.success && res.csvText) {
        const days = date_from === date_to ? date_from : `${date_from}_to_${date_to}`;
        downloadCsv(`hr_activity_log_${days}.csv`, res.csvText);
        toast.success("Activity exported");
      } else {
        toast.error(res.error || "Failed to export CSV");
      }
    } catch {
      toast.error("Error exporting file");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Activity Logs"
        description="Photos and places that employees sent in from the field, for you to review."
        actions={
          <>
            <Button variant="outline" onClick={handleExport} disabled={isExporting}>
              {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        <ActivityFilters
          filters={filters}
          onFilterChange={(change) => {
            setFilters((prev) => ({ ...prev, ...change }));
            setPage(1);
          }}
          dateRange={dateRange}
          onDateRangeChange={(range) => { setPickedDates(range); setPage(1); }}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
          branches={branches}
        />

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : (
          <ActivityTable
            activities={data?.data || []}
            isLoading={isLoading}
            isFetching={isFetching}
            page={page}
            perPage={perPage}
            onReview={handleOpenReview}
            onDelete={handleOpenDelete}
          />
        )}

        <TablePagination
          currentPage={meta.current_page}
          lastPage={meta.last_page}
          total={meta.total}
          noun="activities"
          onPageChange={setPage}
        />
      </div>

      <ActivityReviewModal
        activity={selectedActivity}
        open={isReviewOpen}
        onOpenChange={setIsReviewOpen}
        onSaveStatus={(id, status, adminNote) =>
          updateStatusMutation.mutate({ id, status, adminNote })
        }
        isSaving={updateStatusMutation.isPending}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete activity"
        description={
          <>
            Are you sure you want to delete this activity of{" "}
            <strong className="font-medium text-foreground">
              {selectedActivity?.employee?.full_name || "this employee"}
            </strong>
            ? Its photos are deleted too. This action cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={() => selectedActivity && deleteMutation.mutate(selectedActivity.id)}
        confirmText="Delete activity"
      />
    </div>
  );
}
