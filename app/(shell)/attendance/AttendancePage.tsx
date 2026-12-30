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

import { AttendanceTable } from "./components/attendance-table";
import { AttendanceFilters, emptyFilters } from "./components/attendance-filters";
import { AttendanceDetailsDialog } from "./components/attendance-details-dialog";

import {
  getAttendanceRecordsAction,
  deleteAttendanceRecordAction,
  exportAttendanceRecordsAction,
} from "@/app/actions/attendance-actions";
import {
  getBranchesAction,
  getDepartmentsAction,
} from "@/app/actions/talent-actions";
import { AttendanceRecord } from "./types";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";

export default function AttendancePage() {
  return (
    <PermissionGuard permission={["view_attendance_records", "manage_attendance_records"]}>
      <AttendanceContent />
    </PermissionGuard>
  );
}

const formatDay = (date: Date) => format(date, "yyyy-MM-dd");

function AttendanceContent() {
  const canManage = useAuth().hasPermission("manage_attendance_records");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Attendance" },
  ]);

  const queryClient = useQueryClient();

  // Filters & Pagination State
  const [filters, setFilters] = useState(emptyFilters);
  const [pickedDates, setPickedDates] = useState<DateRange>();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Always set: without dates the CRM counts, and exports, every record there is
  // One employee has few rows a day, so choosing one starts with this month
  const dateRange = pickedDates ?? (filters.employee_id ? getThisMonth() : getToday());
  const today = formatDay(getToday().from);
  const start_date = dateRange.from ? formatDay(dateRange.from) : today;
  const end_date = dateRange.to ? formatDay(dateRange.to) : start_date;
  const query = { ...filters, start_date, end_date };

  const hasActiveFilters =
    Object.values(filters).some(Boolean) || Boolean(pickedDates);

  // Dialog States
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["attendance-records", query, page, perPage],
    queryFn: async () => {
      const res = await getAttendanceRecordsAction({
        ...query,
        page,
        per_page: perPage,
        sort_by: "date",
        sort_direction: "desc",
      });
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  // Supporting Option Queries
  const { data: branches = [] } = useQuery({
    queryKey: ["branches"],
    queryFn: async () => {
      const res = await getBranchesAction();
      if (!res.success) return [];
      return res.data || [];
    },
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await getDepartmentsAction();
      if (!res.success) return [];
      return res.data || [];
    },
  });

  const pagination = data || { current_page: 1, last_page: 1, total: 0 };

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteAttendanceRecordAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      toast.success("Attendance record deleted");
      setDeleteOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to delete record");
    },
  });

  // Handlers
  const handleOpenDetails = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    setIsDetailsOpen(true);
  };

  const handleOpenDelete = (record: AttendanceRecord) => {
    setSelectedRecord(record);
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
      const res = await exportAttendanceRecordsAction(query);
      if (res.success && res.csvText) {
        const days = start_date === end_date ? start_date : `${start_date}_to_${end_date}`;
        downloadCsv(`attendance_records_${days}.csv`, res.csvText);
        toast.success("Attendance records exported");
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
        title="Attendance Records"
        description="When employees clocked in and out, and who was late or left early."
        actions={
          <>
            {canManage && (
              <Button variant="outline" onClick={handleExport} disabled={isExporting}>
                {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
                Export CSV
              </Button>
            )}
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        <AttendanceFilters
          filters={filters}
          onFilterChange={(change) => {
            setFilters((prev) => ({ ...prev, ...change }));
            setPage(1);
          }}
          dateRange={dateRange}
          onDateRangeChange={(range) => {
            setPickedDates(range);
            setPage(1);
          }}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
          branches={branches}
          departments={departments}
        />

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : (
          <AttendanceTable
            records={data?.data || []}
            isLoading={isLoading}
            isFetching={isFetching}
            page={page}
            perPage={perPage}
            onViewDetails={handleOpenDetails}
            onDelete={canManage ? handleOpenDelete : undefined}
          />
        )}

        <TablePagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          total={pagination.total}
          noun="records"
          onPageChange={setPage}
        />
      </div>

      <AttendanceDetailsDialog
        record={selectedRecord}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete attendance record"
        description={
          <>
            Are you sure you want to delete the record of{" "}
            <strong className="font-medium text-foreground">
              {selectedRecord?.employee?.full_name || "this employee"}
            </strong>{" "}
            on {selectedRecord?.date}? This action cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={() => selectedRecord && deleteMutation.mutate(selectedRecord.id)}
        confirmText="Delete record"
      />
    </div>
  );
}
