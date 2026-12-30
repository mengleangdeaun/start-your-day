"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { UserSearch, Users } from "lucide-react";
import { exportTotalsAction, getTotalsAction } from "@/app/actions/report-actions";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { Alert } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { formatMinutes, personUrl, reportPermissions, sortOptions } from "../report";
import { ChoiceFilter } from "./choice-filter";
import { ReportDates, useReportAddress } from "./report-address";
import { ExportButton, ReportToolbar } from "./report-toolbar";

const emptyFilters = { search: "", branch_id: "", department_id: "" };

export function ByEmployeeTab() {
  const canSeeTotals = useAuth().hasPermission(reportPermissions.totals);
  const router = useRouter();
  const address = useReportAddress();
  const period = address.getPeriod("month");
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState(sortOptions[0].value);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const query = { ...filters, ...period };
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["attendance-report", query, sort, page, perPage],
    queryFn: async () => {
      const res = await getTotalsAction({ ...query, sort, page, limit: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    enabled: canSeeTotals,
  });
  const employees = data?.items ?? [];

  const setFilter = (change: Partial<typeof emptyFilters>) => {
    setFilters((prev) => ({ ...prev, ...change }));
    setPage(1);
  };

  // One person has a page of their own
  const employeeFilter = (
    <EmployeeFilter value="" onChange={(id) => id && router.push(personUrl(id, period))} />
  );
  const dates = (
    <ReportDates
      period={period}
      onChange={(change) => {
        address.change(change);
        setPage(1);
      }}
    />
  );

  if (!canSeeTotals) {
    return (
      <div className="table-container p-4">
        <TableFilters>
          {employeeFilter}
          {dates}
        </TableFilters>
        <TableEmpty icon={UserSearch} title="Choose an employee" description="You will see what they did each day." />
      </div>
    );
  }

  return (
    <div className="table-container p-4">
      <ReportToolbar period={period} isFetching={isFetching} onRefresh={refetch}>
        <ExportButton filename="attendance_report" period={period} getCsv={() => exportTotalsAction(query)} />
      </ReportToolbar>

      <TableFilters
        search={filters.search}
        onSearchChange={(search) => setFilter({ search })}
        searchPlaceholder="Search name or ID..."
        hasActiveFilters={Object.values(filters).some(Boolean) || address.hasDates}
        onClearFilters={() => {
          setFilter(emptyFilters);
          address.change({ from: "", to: "" });
        }}
        perPage={perPage}
        onPerPageChange={(value) => {
          setPerPage(value);
          setPage(1);
        }}
      >
        {employeeFilter}
        {dates}
        <ChoiceFilter kind="branches" value={filters.branch_id} onChange={(branch_id) => setFilter({ branch_id })} />
        <ChoiceFilter
          kind="departments"
          value={filters.department_id}
          onChange={(department_id) => setFilter({ department_id })}
        />
        <div className="w-40">
          <SearchableSelect
            options={sortOptions}
            value={sort}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
            allowClear={false}
          />
        </div>
      </TableFilters>

      {error ? (
        <Alert variant="destructive">{error.message}</Alert>
      ) : isLoading ? (
        <TableLoading columns={8} rows={5} />
      ) : employees.length === 0 ? (
        <TableEmpty icon={Users} title="No employees found" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead className="text-right">Days present</TableHead>
              <TableHead className="text-right">Late</TableHead>
              <TableHead className="text-right">Left early</TableHead>
              <TableHead className="text-right">Overtime</TableHead>
              <TableHead className="text-right">Hours worked</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map((employee, index) => (
              <TableRow key={employee.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                <TableCell className="text-muted-foreground">{(page - 1) * perPage + index + 1}</TableCell>
                <EmployeeCell employee={employee} href={personUrl(employee.id, period)} />
                <TableCell>
                  <div>{employee.branch || "—"}</div>
                  <div className="text-xs text-muted-foreground">{employee.department}</div>
                </TableCell>
                <TableCell className="text-right">{employee.present_days}</TableCell>
                <TableCell className="text-right">{formatMinutes(employee.late)}</TableCell>
                <TableCell className="text-right">{formatMinutes(employee.left_early)}</TableCell>
                <TableCell className="text-right">{formatMinutes(employee.overtime)}</TableCell>
                <TableCell className="text-right font-medium">{employee.worked || "—"}</TableCell>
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
  );
}
