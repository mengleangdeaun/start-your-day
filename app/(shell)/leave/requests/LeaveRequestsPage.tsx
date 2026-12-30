"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";

import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { downloadCsv } from "@/lib/download-csv";
import { cambodiaDay } from "@/lib/today";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableFilters } from "@/components/shared/table-filters";
import { TablePagination } from "@/components/shared/table-pagination";
import {
  approveLeaveRequestAction,
  deleteLeaveRequestAction,
  exportLeaveRequestsAction,
  getLeaveRequestsAction,
  rejectLeaveRequestAction,
} from "@/app/actions/leave-actions";

import { LeaveRequestDialog } from "../components/leave-request-dialog";
import { LeaveRequestTable } from "../components/leave-request-table";
import { LeaveRequest, formatLeaveDates, leaveRequestPermissions, leaveStatusOptions } from "../leave";

export default function LeaveRequestsPage() {
  return (
    <PermissionGuard permission={leaveRequestPermissions}>
      <LeaveRequestsContent />
    </PermissionGuard>
  );
}

const formatDay = (date?: Date) => date && format(date, "yyyy-MM-dd");

function LeaveRequestsContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Leave" }, { label: "Requests" }]);

  const queryClient = useQueryClient();
  const canReview = useAuth().hasPermission("manage_leave_records");

  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [pickedStatus, setPickedStatus] = useState<string>();
  // Someone who is chosen may have nothing pending
  const status = pickedStatus ?? (employeeId ? "" : "pending");
  const [dateRange, setDateRange] = useState<DateRange>();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [selected, setSelected] = useState<LeaveRequest | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const filters = {
    search,
    employee_id: employeeId,
    status,
    start_date: formatDay(dateRange?.from),
    end_date: formatDay(dateRange?.to),
  };

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["leave-requests", filters, page, perPage],
    queryFn: async () => {
      const res = await getLeaveRequestsAction({ ...filters, page, per_page: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  const meta = data?.meta || { current_page: 1, last_page: 1, total: 0 };
  // Deciding the last request of a page leaves that page empty
  if (data && page > meta.last_page) setPage(meta.last_page);

  // Also after an error: someone else may have decided the request meanwhile
  const refreshLeave = () => {
    queryClient.invalidateQueries({ queryKey: ["leave-requests"] });
    queryClient.invalidateQueries({ queryKey: ["leave-balances"] });
  };

  const decide = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason?: string }) => {
      const res = reason
        ? await rejectLeaveRequestAction(id, reason)
        : await approveLeaveRequestAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: (_, { reason }) => {
      toast.success(reason ? "Leave rejected" : "Leave approved");
      setIsDialogOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: refreshLeave,
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteLeaveRequestAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Leave request deleted");
      setIsDeleteOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: refreshLeave,
  });

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await exportLeaveRequestsAction(filters);
      if (res.success && res.csvText) {
        downloadCsv(`leave_requests_${cambodiaDay()}.csv`, res.csvText);
        toast.success("Leave requests exported");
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
        title="Leave Requests"
        description="Leave that employees asked for in the app, for you to approve or reject."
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
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search by employee name or ID..."
          hasActiveFilters={Boolean(search || employeeId || dateRange) || status !== "pending"}
          onClearFilters={() => {
            setSearch("");
            setEmployeeId("");
            setPickedStatus(undefined);
            setDateRange(undefined);
            setPage(1);
          }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <EmployeeFilter value={employeeId} onChange={(value) => { setEmployeeId(value); setPage(1); }} />
          <DateRangePicker
            value={dateRange}
            onChange={(range) => { setDateRange(range); setPage(1); }}
            placeholder="Any leave dates"
            className="w-64"
          />
          <div className="w-40">
            <SearchableSelect
              options={[{ value: "", label: "All statuses" }, ...leaveStatusOptions]}
              value={status}
              onChange={(value) => { setPickedStatus(value); setPage(1); }}
              placeholder="All statuses"
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : (
          <LeaveRequestTable
            requests={data?.data || []}
            isLoading={isLoading}
            isFetching={isFetching}
            page={page}
            perPage={perPage}
            canReview={canReview}
            onOpen={(request) => { setSelected(request); setIsDialogOpen(true); }}
            onDelete={(request) => { setSelected(request); setIsDeleteOpen(true); }}
          />
        )}

        <TablePagination
          currentPage={meta.current_page}
          lastPage={meta.last_page}
          total={meta.total}
          noun="requests"
          onPageChange={setPage}
        />
      </div>

      <LeaveRequestDialog
        request={selected}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        canReview={canReview}
        onApprove={(id) => decide.mutate({ id })}
        onReject={(id, reason) => decide.mutate({ id, reason })}
        isSaving={decide.isPending}
      />

      <DeleteModal
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete leave request"
        description={
          <>
            Are you sure you want to delete the leave request of{" "}
            <strong className="font-medium text-foreground">
              {selected?.employee?.full_name || "this employee"}
            </strong>{" "}
            for {selected && formatLeaveDates(selected)}? The employee is not told. This action cannot
            be undone.
          </>
        }
        isDeleting={remove.isPending}
        onConfirm={() => selected && remove.mutate(selected.id)}
        confirmText="Delete request"
      />
    </div>
  );
}
