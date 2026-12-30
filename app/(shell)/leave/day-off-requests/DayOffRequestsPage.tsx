"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { ActionButton } from "@/components/shared/action-button";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Fact, ReviewForm } from "@/components/shared/review-form";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import {
  approveDayOffRequestAction,
  getDayOffRequestsAction,
  rejectDayOffRequestAction,
} from "@/app/actions/day-off-actions";

import { DayOffRequest, formatDayOff, formatPeriod, formatWeekDays } from "../day-off";
import { formatMoment, leaveStatusConfig, leaveStatusOptions } from "../leave";

export default function DayOffRequestsPage() {
  return (
    <PermissionGuard permission="manage_day_offs">
      <DayOffRequestsContent />
    </PermissionGuard>
  );
}

function StatusBadge({ status }: Pick<DayOffRequest, "status">) {
  return (
    <Badge variant={leaveStatusConfig[status]?.variant ?? "secondary"}>
      {leaveStatusConfig[status]?.label ?? status}
    </Badge>
  );
}

function DayOffRequestsContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Leave" }, { label: "Day Off Requests" }]);

  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [pickedStatus, setPickedStatus] = useState<string>();
  // Someone who is chosen may have nothing pending
  const status = pickedStatus ?? (employeeId ? "" : "pending");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selected, setSelected] = useState<DayOffRequest | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["day-off-requests", search, employeeId, status, page, perPage],
    queryFn: async () => {
      const res = await getDayOffRequestsAction({ search, employee_id: employeeId, status, page, per_page: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const requests = data?.items ?? [];
  // Deciding the last request of a page leaves that page empty
  if (data && page > data.last_page) setPage(data.last_page);

  const decide = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason?: string }) => {
      const res = reason ? await rejectDayOffRequestAction(id, reason) : await approveDayOffRequestAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: (_, { reason }) => {
      toast.success(reason ? "Request rejected" : "Request approved");
      setIsOpen(false);
    },
    onError: (err) => toast.error(err.message),
    // Also after an error: someone else may have decided the request meanwhile
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["day-off-requests"] });
      queryClient.invalidateQueries({ queryKey: ["day-offs"] });
    },
  });

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Day Off Requests"
        description="Employees who asked in the app for other days off."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
            Refresh
          </Button>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search by employee name or ID..."
          hasActiveFilters={Boolean(search || employeeId) || status !== "pending"}
          onClearFilters={() => { setSearch(""); setEmployeeId(""); setPickedStatus(undefined); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <EmployeeFilter value={employeeId} onChange={(value) => { setEmployeeId(value); setPage(1); }} />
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
        ) : isLoading ? (
          <TableLoading columns={6} rows={5} />
        ) : requests.length === 0 ? (
          <TableEmpty
            icon={CalendarDays}
            title="No requests found"
            description="Try another search or filter."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Wants</TableHead>
                <TableHead>Requested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request, index) => (
                <TableRow key={request.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell className="text-muted-foreground">{(page - 1) * perPage + index + 1}</TableCell>
                  <EmployeeCell employee={request.employee} />
                  <TableCell className="max-w-72 whitespace-normal">
                    <div>{formatDayOff(request)}</div>
                    <div className="text-xs text-muted-foreground">{formatPeriod(request)}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatMoment(request.created_at)}</TableCell>
                  <TableCell>
                    <StatusBadge status={request.status} />
                  </TableCell>
                  <TableCell className={stickyActionsClass}>
                    <div className="flex justify-end">
                      <ActionButton
                        actionType="view"
                        tooltip={request.status === "pending" ? "Review" : undefined}
                        aria-label={`Request of ${request.employee?.full_name ?? "unknown employee"}`}
                        onClick={() => { setSelected(request); setIsOpen(true); }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={page}
          lastPage={data?.last_page ?? 1}
          total={data?.total ?? 0}
          noun="requests"
          onPageChange={setPage}
        />
      </div>

      {selected && (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-xl">
            <DialogHeader className="border-b p-5 pr-12">
              <DialogTitle>{selected.employee?.full_name ?? "Unknown employee"}</DialogTitle>
              <DialogDescription>{selected.employee?.employee_id}</DialogDescription>
            </DialogHeader>
            <ReviewForm
              key={selected.id}
              isReviewable={selected.status === "pending"}
              approveNote="Approve? This replaces the day off they have now, and the employee is told."
              onApprove={() => decide.mutate({ id: selected.id })}
              onReject={(reason) => decide.mutate({ id: selected.id, reason })}
              onClose={() => setIsOpen(false)}
              isSaving={decide.isPending}
            >
              <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4 tabular-nums">
                <Fact label="Now">{formatWeekDays(selected.current_days_off)}</Fact>
                <Fact label="Wants">{formatDayOff(selected)}</Fact>
                <Fact label="When">{formatPeriod(selected)}</Fact>
                <Fact label="Status">
                  <StatusBadge status={selected.status} />
                </Fact>
                <Fact label="Requested">{formatMoment(selected.created_at)}</Fact>
                {selected.approver && <Fact label="Decided by">{selected.approver}</Fact>}
              </dl>
              {selected.reason && (
                <section className="space-y-1">
                  <h3 className="font-medium">Reason</h3>
                  <p className="whitespace-pre-wrap wrap-break-word">{selected.reason}</p>
                </section>
              )}
              {selected.rejection_reason && (
                <section className="space-y-1">
                  <h3 className="font-medium">Why it was rejected</h3>
                  <p className="whitespace-pre-wrap wrap-break-word">{selected.rejection_reason}</p>
                </section>
              )}
            </ReviewForm>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
