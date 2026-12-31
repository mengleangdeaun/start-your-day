"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Download, Loader2, Plus, Users } from "lucide-react";
import { toast } from "sonner";

import { useAddress } from "@/hooks/use-address";
import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { downloadCsv } from "@/lib/download-csv";
import { cambodiaDay } from "@/lib/today";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  stickyActionsClass,
} from "@/components/ui/table";
import { ActionButton } from "@/components/shared/action-button";
import { useChoices } from "@/components/shared/choice-field";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { exportEmployeesAction, getEmployeesAction } from "@/app/actions/employee-actions";

import { employeePermissions, readFilters, sortOptions, statusOptions } from "./employees";

export default function EmployeeListPage() {
  return (
    <PermissionGuard permission={employeePermissions}>
      <EmployeeList />
    </PermissionGuard>
  );
}

function EmployeeList() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Employee Records" }, { label: "Employee List" }]);

  const canManage = useAuth().hasPermission("manage_employees");
  const { params, change } = useAddress();
  const { filters, page, perPage } = readFilters(params);
  /** Another filter starts at the first page again */
  const filter = (changes: Record<string, string>) => change({ ...changes, page: "" });

  const { data: branches = [] } = useChoices("branches");
  const { data: departments = [] } = useChoices("departments");
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["employees", filters, page, perPage],
    queryFn: async () => {
      const res = await getEmployeesAction(filters, page, perPage);
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const employees = data?.items ?? [];

  // An old address can ask for a page that is no longer there
  const lastPage = data?.last_page ?? page;
  useEffect(() => {
    if (page > lastPage) change({ page: String(lastPage) });
  });

  const exportCsv = useMutation({
    mutationFn: async () => {
      const res = await exportEmployeesAction(filters);
      if (!res.success) throw new Error(res.error);
      downloadCsv(`employees_${cambodiaDay()}.csv`, res.csvText ?? "");
    },
    onSuccess: () => toast.success("Employees exported"),
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Employee List"
        description="Job and contact details of all employees. Click a name to see more."
        actions={
          <>
            <Button variant="outline" onClick={() => exportCsv.mutate()} disabled={exportCsv.isPending}>
              {exportCsv.isPending ? <Loader2 className="animate-spin" /> : <Download />}
              Export CSV
            </Button>
            {canManage && (
              <Button nativeButton={false} render={<Link href="/employees/list/new" />}>
                <Plus />
                Add employee
              </Button>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={filters.search}
          onSearchChange={(search) => filter({ search })}
          searchPlaceholder="Search name, ID, phone..."
          hasActiveFilters={Boolean(filters.search || filters.branch || filters.department) || filters.status !== "active"}
          onClearFilters={() => filter({ search: "", branch: "", department: "", status: "" })}
          perPage={perPage}
          onPerPageChange={(rows) => filter({ rows: String(rows) })}
        >
          <div className="w-44">
            <SearchableSelect
              options={[
                { value: "", label: "All branches" },
                ...branches.map(({ id, name }) => ({ value: String(id), label: name })),
              ]}
              value={filters.branch}
              onChange={(branch) => filter({ branch })}
              placeholder="All branches"
            />
          </div>
          <div className="w-44">
            <SearchableSelect
              options={[
                { value: "", label: "All departments" },
                ...departments.map(({ id, name }) => ({ value: String(id), label: name })),
              ]}
              value={filters.department}
              onChange={(department) => filter({ department })}
              placeholder="All departments"
            />
          </div>
          <div className="w-36">
            <SearchableSelect
              options={statusOptions}
              value={filters.status}
              onChange={(status) => filter({ status })}
              allowClear={false}
            />
          </div>
          <div className="w-40">
            <SearchableSelect
              options={sortOptions}
              value={filters.sort}
              onChange={(sort) => filter({ sort })}
              allowClear={false}
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={canManage ? 8 : 7} rows={5} />
        ) : employees.length === 0 ? (
          <TableEmpty icon={Users} title="No employees found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Job</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                {canManage && <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee, index) => (
                <TableRow key={employee.ulid} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell className="text-muted-foreground">{(page - 1) * perPage + index + 1}</TableCell>
                  <EmployeeCell employee={employee} href={`/employees/list/${employee.ulid}`} />
                  <TableCell>
                    <div>{employee.designation || "—"}</div>
                    <div className="text-xs text-muted-foreground">{employee.department}</div>
                  </TableCell>
                  <TableCell>{employee.branch || "—"}</TableCell>
                  <TableCell>
                    <div>{employee.phone || "—"}</div>
                    <div className="text-xs text-muted-foreground">{employee.email}</div>
                  </TableCell>
                  <TableCell>
                    {employee.date_of_joining ? format(parseISO(employee.date_of_joining), "MMM d, yyyy") : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={employee.is_active ? "success" : "secondary"}>
                      {employee.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  {canManage && (
                    <TableCell className={stickyActionsClass}>
                      <div className="flex justify-end">
                        <ActionButton
                          actionType="edit"
                          aria-label={`Edit ${employee.full_name}`}
                          nativeButton={false}
                          render={<Link href={`/employees/list/${employee.ulid}/edit`} />}
                        />
                      </div>
                    </TableCell>
                  )}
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
          onPageChange={(next) => change({ page: String(next) })}
        />
      </div>
    </div>
  );
}
