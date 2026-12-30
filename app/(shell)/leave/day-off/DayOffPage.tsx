"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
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
import { useChoices } from "@/components/shared/choice-field";
import { DeleteModal } from "@/components/shared/delete-modal";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { getDayOffEmployeesAction, removeDayOffAction } from "@/app/actions/day-off-actions";

import { DayOffDialog } from "../components/day-off-dialog";
import { DayOffEmployee, formatDayOff, formatPeriod, formatWeekDays } from "../day-off";

export default function DayOffPage() {
  return (
    <PermissionGuard permission="manage_day_offs">
      <DayOffContent />
    </PermissionGuard>
  );
}

function DayOffContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Leave" }, { label: "Day Off" }]);

  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selected, setSelected] = useState<DayOffEmployee | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

  const { data: branches = [] } = useChoices("branches");
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["day-offs", search, employeeId, branchId, page, perPage],
    queryFn: async () => {
      const res = await getDayOffEmployeesAction({ search, employee_id: employeeId, branch_id: branchId, page, per_page: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const employees = data?.items ?? [];

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await removeDayOffAction(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Day off removed");
      setIsRemoveOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["day-offs"] }),
  });

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Day Off"
        description="The days each employee is free. Without a day off of their own, the days of their work shift count."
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
          hasActiveFilters={Boolean(search || employeeId || branchId)}
          onClearFilters={() => { setSearch(""); setEmployeeId(""); setBranchId(""); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <EmployeeFilter value={employeeId} onChange={(value) => { setEmployeeId(value); setPage(1); }} />
          <div className="w-48">
            <SearchableSelect
              options={[
                { value: "", label: "All branches" },
                ...branches.map(({ id, name }) => ({ value: String(id), label: name })),
              ]}
              value={branchId}
              onChange={(value) => { setBranchId(value); setPage(1); }}
              placeholder="All branches"
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={5} rows={5} />
        ) : employees.length === 0 ? (
          <TableEmpty icon={CalendarDays} title="No employees found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Day off</TableHead>
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee, index) => (
                <TableRow key={employee.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell className="text-muted-foreground">{(page - 1) * perPage + index + 1}</TableCell>
                  <EmployeeCell employee={employee} />
                  <TableCell>
                    <div>{employee.branch || "—"}</div>
                    <div className="text-xs text-muted-foreground">{employee.department}</div>
                  </TableCell>
                  <TableCell className="max-w-72 whitespace-normal">
                    <div>
                      {employee.day_off ? formatDayOff(employee.day_off) : formatWeekDays(employee.shift_days_off)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {employee.day_off
                        ? formatPeriod(employee.day_off)
                        : employee.shift
                          ? `From work shift: ${employee.shift}`
                          : "No work shift"}
                    </div>
                  </TableCell>
                  <TableCell className={stickyActionsClass}>
                    <div className="flex justify-end gap-1">
                      <ActionButton
                        actionType="edit"
                        tooltip="Set day off"
                        aria-label={`Set day off of ${employee.full_name}`}
                        onClick={() => { setSelected(employee); setIsFormOpen(true); }}
                      />
                      {employee.day_off && (
                        <ActionButton
                          actionType="delete"
                          tooltip="Remove"
                          aria-label={`Remove day off of ${employee.full_name}`}
                          onClick={() => { setSelected(employee); setIsRemoveOpen(true); }}
                        />
                      )}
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
          noun="employees"
          onPageChange={setPage}
        />
      </div>

      <DayOffDialog employee={selected} open={isFormOpen} onOpenChange={setIsFormOpen} />

      <DeleteModal
        open={isRemoveOpen}
        onOpenChange={setIsRemoveOpen}
        title="Remove day off"
        description={
          <>
            The days off of the work shift will count for{" "}
            <strong className="font-medium text-foreground">{selected?.full_name}</strong> again. The employee is
            not told.
          </>
        }
        isDeleting={remove.isPending}
        onConfirm={() => selected?.day_off && remove.mutate(selected.day_off.id)}
        confirmText="Remove day off"
      />
    </div>
  );
}
