"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Plus, RefreshCcw, Upload } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cambodiaDay } from "@/lib/today";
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
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { getLeaveBalancesAction } from "@/app/actions/leave-actions";

import { EmployeeCell } from "@/components/shared/employee-cell";
import { LeaveBalanceDialog } from "../components/leave-balance-dialog";
import { LeaveBalanceImportDialog } from "../components/leave-balance-import-dialog";
import { LeaveBalance, formatDays, leaveBalancePermissions } from "../leave";

export default function LeaveBalancesPage() {
  return (
    <PermissionGuard permission={leaveBalancePermissions}>
      <LeaveBalancesContent />
    </PermissionGuard>
  );
}

function LeaveBalancesContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Leave" }, { label: "Balances" }]);

  // The CRM would also let people who may only view balances change them
  const canEdit = useAuth().hasPermission("manage_leave_allocations");

  const thisYear = Number(cambodiaDay().slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selected, setSelected] = useState<LeaveBalance | null>(null);

  const yearOptions = [1, 0, -1, -2].map((offset) => {
    const value = String(thisYear + offset);
    return { value, label: value };
  });

  const openForm = (balance: LeaveBalance | null) => {
    setSelected(balance);
    setIsFormOpen(true);
  };

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["leave-balances", year, search, employeeId, page, perPage],
    queryFn: async () => {
      const res = await getLeaveBalancesAction({ year, search, employee_id: employeeId, page, per_page: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  const balances: LeaveBalance[] = data?.data || [];

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Leave Balances"
        description="Days each employee has earned, taken and still has left."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
            {canEdit && (
              <>
                <Button variant="outline" onClick={() => setIsImportOpen(true)}>
                  <Upload />
                  Import
                </Button>
                <Button onClick={() => openForm(null)}>
                  <Plus />
                  Add balance
                </Button>
              </>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search by employee name or ID..."
          hasActiveFilters={Boolean(search || employeeId) || year !== thisYear}
          onClearFilters={() => { setSearch(""); setEmployeeId(""); setYear(thisYear); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <EmployeeFilter value={employeeId} onChange={(value) => { setEmployeeId(value); setPage(1); }} />
          <div className="w-32">
            <SearchableSelect
              options={yearOptions}
              value={String(year)}
              onChange={(value) => { setYear(Number(value)); setPage(1); }}
              placeholder="Year"
              allowClear={false}
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={canEdit ? 7 : 6} rows={5} />
        ) : balances.length === 0 ? (
          <TableEmpty
            icon={CalendarDays}
            title={`No leave balances found for ${year}`}
            description={
              search || employeeId
                ? "Check the employee, or choose another year."
                : "Employees without a balance can't request leave in that year."
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Leave type</TableHead>
                <TableHead className="text-right">Earned</TableHead>
                <TableHead className="text-right">Taken</TableHead>
                <TableHead className="text-right">Left</TableHead>
                {canEdit && (
                  <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {balances.map((row, index) => (
                <TableRow key={row.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell className="text-muted-foreground">
                    {(page - 1) * perPage + index + 1}
                  </TableCell>
                  <EmployeeCell employee={row.employee} />
                  <TableCell>{row.leave_type?.name || "—"}</TableCell>
                  <TableCell className="text-right">{formatDays(row.total_accrued)}</TableCell>
                  <TableCell className="text-right">{formatDays(row.total_taken)}</TableCell>
                  <TableCell className="text-right font-medium">{formatDays(row.balance)}</TableCell>
                  {canEdit && (
                    <TableCell className={stickyActionsClass}>
                      <div className="flex justify-end">
                        <ActionButton actionType="edit" onClick={() => openForm(row)} />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Unlike the other lists, this one has its page numbers beside `data`, not in `meta` */}
        <TablePagination
          currentPage={data?.current_page ?? 1}
          lastPage={data?.last_page ?? 1}
          total={data?.total}
          noun="balances"
          onPageChange={setPage}
        />
      </div>

      <LeaveBalanceDialog
        balance={selected}
        defaultYear={year}
        yearOptions={yearOptions}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
      />

      <LeaveBalanceImportDialog
        defaultYear={year}
        yearOptions={yearOptions}
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
      />
    </div>
  );
}
