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

import { AttendanceTable } from "./components/attendance-table";
import { AttendanceFilters } from "./components/attendance-filters";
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
    <PermissionGuard permission={["view_attendance_records", "view_attendance"]}>
      <AttendanceContent />
    </PermissionGuard>
  );
}

function AttendanceContent() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("manage_attendance_records");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Attendance" },
  ]);

  const queryClient = useQueryClient();

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [inStatusFilter, setInStatusFilter] = useState("");
  const [outStatusFilter, setOutStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Derived date string bounds
  const startDate = dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : "";
  const endDate = dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : "";

  // Dialog Overlay States
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<AttendanceRecord | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Query: Attendance Records
  const {
    data: attendanceResult,
    isLoading: isAttendanceLoading,
    isFetching: isAttendanceFetching,
    refetch,
  } = useQuery({
    queryKey: [
      "attendance-records",
      search,
      branchFilter,
      departmentFilter,
      inStatusFilter,
      outStatusFilter,
      startDate,
      endDate,
      page,
      perPage,
    ],
    queryFn: async () => {
      const res = await getAttendanceRecordsAction({
        search,
        branch_id: branchFilter,
        department_id: departmentFilter,
        in_status: inStatusFilter,
        out_status: outStatusFilter,
        start_date: startDate,
        end_date: endDate,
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

  const records = attendanceResult?.data || [];
  const pagination = attendanceResult || { current_page: 1, last_page: 1, total: 0 };

  // Mutation: Delete Attendance Record
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteAttendanceRecordAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      toast.success("Attendance record deleted successfully!");
      setDeleteOpen(false);
      setRecordToDelete(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete record");
    },
  });

  // Handlers
  const handleOpenDetails = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    setIsDetailsOpen(true);
  };

  const handleOpenDelete = (record: AttendanceRecord) => {
    setRecordToDelete(record);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (recordToDelete) {
      deleteMutation.mutate(recordToDelete.id);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setBranchFilter("");
    setDepartmentFilter("");
    setInStatusFilter("");
    setOutStatusFilter("");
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
      const res = await exportAttendanceRecordsAction({
        search,
        branch_id: branchFilter,
        department_id: departmentFilter,
        in_status: inStatusFilter,
        out_status: outStatusFilter,
        start_date: startDate,
        end_date: endDate,
      });
      if (res.success && res.csvText) {
        const blob = new Blob([res.csvText], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `attendance_records_${new Date().toISOString().split("T")[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        toast.success("Attendance records exported successfully!");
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
        title="Attendance Records"
        description="Track daily employee clock-in, clock-out, session timestamps, and punctuality logs."
        actions={
          <>
            <Button variant="outline" onClick={handleExportCSV} disabled={isExporting}>
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
            <Button variant="outline" onClick={() => refetch()} disabled={isAttendanceFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isAttendanceFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        {/* Table Filters Component */}
        <AttendanceFilters
          filters={{
            search,
            branch_id: branchFilter,
            department_id: departmentFilter,
            in_status: inStatusFilter,
            out_status: outStatusFilter,
            start_date: startDate,
            end_date: endDate,
            per_page: perPage,
          }}
          onFilterChange={(key, val) => {
            if (key === "search") setSearch(val);
            if (key === "branch_id") setBranchFilter(val);
            if (key === "department_id") setDepartmentFilter(val);
            if (key === "in_status") setInStatusFilter(val);
            if (key === "out_status") setOutStatusFilter(val);
            if (key === "per_page") setPerPage(val);
            setPage(1);
          }}
          dateRange={dateRange}
          onDateRangeChange={handleDateRangeChange}
          onClearFilters={handleClearFilters}
          branches={branches}
          departments={departments}
        />

        {/* Data Table */}
        <AttendanceTable
          records={records}
          isLoading={isAttendanceLoading}
          isFetching={isAttendanceFetching}
          onViewDetails={handleOpenDetails}
          onDelete={handleOpenDelete}
        />

        {/* Unified Pagination Block */}
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10 mt-4">
            <span className="text-xs text-muted-foreground">
              Showing page <strong className="text-foreground">{pagination.current_page}</strong> of <strong className="text-foreground">{pagination.last_page}</strong> ({pagination.total || 0} records total)
            </span>
            <Pagination className="w-fit mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={pagination.current_page === 1}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
                <PaginationPages
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  onPageChange={setPage}
                />
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                    disabled={pagination.current_page === pagination.last_page}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* Details Dialog */}
      <AttendanceDetailsDialog
        record={selectedRecord}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />

      {/* Delete Modal */}
      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Attendance Record"
        itemName={recordToDelete ? `${recordToDelete.employee?.full_name} (${recordToDelete.date})` : undefined}
        description={
          <>
            Are you sure you want to delete attendance log for{" "}
            <strong className="text-foreground">"{recordToDelete?.employee?.full_name}"</strong> on{" "}
            <strong className="text-foreground">{recordToDelete?.date}</strong>? 
            This action cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Record"
      />
    </div>
  );
}
