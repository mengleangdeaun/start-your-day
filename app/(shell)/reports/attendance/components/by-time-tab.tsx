"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { CalendarRange, ClipboardList } from "lucide-react";
import { exportFeedAction, getFeedAction } from "@/app/actions/report-actions";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { Place } from "@/components/shared/place";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { Alert } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { formatClock, isTooLong, personUrl, reportPermissions } from "../report";
import { ChoiceFilter } from "./choice-filter";
import { EventStatus } from "./event-status";
import { ReportDates, useReportAddress } from "./report-address";
import { ExportButton, ReportToolbar } from "./report-toolbar";

const emptyFilters = { search: "", employee_id: "", branch_id: "", designation_id: "" };

export function ByTimeTab() {
  const canOpenPerson = useAuth().hasPermission([reportPermissions.totals, reportPermissions.events]);
  const address = useReportAddress();
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);

  // One employee has few rows a day, so choosing one starts with this month
  const period = address.getPeriod(filters.employee_id ? "month" : "today");
  const tooLong = isTooLong(period, filters.employee_id);
  const query = { ...filters, ...period };

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["attendance-report-feed", query, page, perPage],
    queryFn: async () => {
      const res = await getFeedAction({ ...query, page, per_page: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    enabled: !tooLong,
  });
  const events = data?.items ?? [];

  const setFilter = (change: Partial<typeof emptyFilters>) => {
    setFilters((prev) => ({ ...prev, ...change }));
    setPage(1);
  };

  return (
    <div className="table-container p-4">
      <ReportToolbar period={period} isFetching={isFetching || tooLong} onRefresh={refetch}>
        <ExportButton
          filename="attendance_by_time"
          period={period}
          getCsv={() => exportFeedAction(query)}
          disabled={tooLong}
        />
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
        <EmployeeFilter value={filters.employee_id} onChange={(employee_id) => setFilter({ employee_id })} />
        <ReportDates
          period={period}
          onChange={(change) => {
            address.change(change);
            setPage(1);
          }}
        />
        <ChoiceFilter kind="branches" value={filters.branch_id} onChange={(branch_id) => setFilter({ branch_id })} />
        <ChoiceFilter
          kind="designations"
          value={filters.designation_id}
          onChange={(designation_id) => setFilter({ designation_id })}
        />
      </TableFilters>

      {tooLong ? (
        <TableEmpty
          icon={CalendarRange}
          title="Too many days"
          description="Choose 31 days or less, or choose one employee."
        />
      ) : error ? (
        <Alert variant="destructive">{error.message}</Alert>
      ) : isLoading ? (
        <TableLoading columns={5} rows={8} />
      ) : events.length === 0 ? (
        <TableEmpty icon={ClipboardList} title="Nothing found" description="Choose other dates to look further back." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>What</TableHead>
              <TableHead>Place</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((event) => (
              <TableRow key={event.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                <TableCell>
                  <div>{formatClock(event.time)}</div>
                  <div className="text-xs text-muted-foreground">{format(parseISO(event.date), "MMM d, yyyy")}</div>
                </TableCell>
                <EmployeeCell
                  employee={{
                    ...event.employee,
                    employee_id: [event.employee.employee_id, event.employee.job].filter(Boolean).join(" · "),
                  }}
                  href={canOpenPerson ? personUrl(event.employee.id, period) : undefined}
                />
                <TableCell className="max-w-72">
                  <div className="truncate" title={event.label}>
                    {event.label || "—"}
                  </div>
                  <div className="truncate text-xs text-muted-foreground" title={event.note}>
                    {event.note}
                  </div>
                </TableCell>
                <TableCell className="max-w-56 truncate" title={event.place}>
                  <Place at={event.place} />
                </TableCell>
                <TableCell>
                  <EventStatus event={event} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <TablePagination
        currentPage={page}
        lastPage={tooLong ? 1 : data?.last_page ?? 1}
        total={data?.total ?? 0}
        noun="rows"
        onPageChange={setPage}
      />
    </div>
  );
}
