"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { CalendarDays, Plus, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { DeleteModal } from "@/components/shared/delete-modal";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { deleteLeaveAssignmentAction, getLeaveAssignmentsAction } from "@/app/actions/leave-actions";

import { LeaveAssignmentDialog } from "../components/leave-assignment-dialog";
import { LeaveAssignment, approverOf } from "../leave";

const statusOptions = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const formatDay = (day: string) => format(parseISO(day), "MMM d, yyyy");

export default function LeaveAssignmentsPage() {
  return (
    <PermissionGuard permission="manage_leave_allocations">
      <LeaveAssignmentsContent />
    </PermissionGuard>
  );
}

function LeaveAssignmentsContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Leave" }, { label: "Assignments" }]);

  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<LeaveAssignment | null>(null);

  const { data = [], isLoading, isFetching, error, refetch } = useQuery<LeaveAssignment[]>({
    queryKey: ["leave-assignments"],
    queryFn: async () => {
      const res = await getLeaveAssignmentsAction();
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });

  // The CRM sends the whole list
  const term = search.trim().toLowerCase();
  const found = data.filter(
    ({ employee, policy, is_active }) =>
      (!status || is_active === (status === "active")) &&
      [employee.full_name, employee.employee_id, policy.name, policy.leave_type].some((text) =>
        text.toLowerCase().includes(term)
      )
  );
  const lastPage = Math.max(1, Math.ceil(found.length / perPage));
  // The last one of the last page may just have been deleted
  const currentPage = Math.min(page, lastPage);
  const firstIndex = (currentPage - 1) * perPage;

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteLeaveAssignmentAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Assignment deleted");
      setIsDeleteOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["leave-assignments"] }),
  });

  const openForm = (assignment: LeaveAssignment | null) => {
    setSelected(assignment);
    setIsFormOpen(true);
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Leave Assignments"
        description="Who can request which leave, and who approves it."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
            <Button onClick={() => openForm(null)}>
              <Plus />
              Assign leave
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search employee or policy..."
          hasActiveFilters={Boolean(search || status)}
          onClearFilters={() => { setSearch(""); setStatus(""); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <div className="w-40">
            <SearchableSelect
              options={statusOptions}
              value={status}
              onChange={(value) => { setStatus(value); setPage(1); }}
              placeholder="All statuses"
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={7} rows={5} />
        ) : found.length === 0 ? (
          <TableEmpty
            icon={CalendarDays}
            title="No leave assignments found"
            description={
              search || status
                ? "Nothing matches your search."
                : "Employees can't request leave until they have a leave policy."
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Policy</TableHead>
                <TableHead>Start date</TableHead>
                <TableHead>Approver</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {found.slice(firstIndex, firstIndex + perPage).map((row, index) => {
                const approver = approverOf(row);
                return (
                  <TableRow key={row.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                    <TableCell className="text-muted-foreground">{firstIndex + index + 1}</TableCell>
                    <EmployeeCell employee={row.employee} />
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="size-2.5 shrink-0 rounded-full bg-secondary forced-color-adjust-none"
                          style={{ backgroundColor: row.policy.color ?? undefined }}
                        />
                        {row.policy.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>{formatDay(row.effective_date)}</div>
                      {row.expiration_date && (
                        <div className="text-xs text-muted-foreground">to {formatDay(row.expiration_date)}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div>{approver.name}</div>
                      {approver.note && <div className="text-xs text-muted-foreground">{approver.note}</div>}
                    </TableCell>
                    <TableCell>
                      <Badge variant={row.is_active ? "success" : "secondary"}>
                        {row.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className={stickyActionsClass}>
                      <div className="flex justify-end gap-1">
                        <ActionButton
                          actionType="edit"
                          aria-label={`Edit ${row.policy.name} of ${row.employee.full_name}`}
                          onClick={() => openForm(row)}
                        />
                        <ActionButton
                          actionType="delete"
                          aria-label={`Delete ${row.policy.name} of ${row.employee.full_name}`}
                          onClick={() => {
                            setSelected(row);
                            setIsDeleteOpen(true);
                          }}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={currentPage}
          lastPage={lastPage}
          total={found.length}
          noun="assignments"
          onPageChange={setPage}
        />
      </div>

      <LeaveAssignmentDialog
        assignment={selected}
        assignments={data}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
      />

      <DeleteModal
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete assignment"
        description={
          <>
            <strong className="font-medium text-foreground">{selected?.employee.full_name}</strong> can no longer request
            leave with {selected?.policy.name}. The leave balance stays.
          </>
        }
        onConfirm={() => selected && remove.mutate(selected.id)}
        isDeleting={remove.isPending}
      />
    </div>
  );
}
