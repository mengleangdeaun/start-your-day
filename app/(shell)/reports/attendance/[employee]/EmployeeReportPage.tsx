"use client";

import { Fragment, useState } from "react";
import { format, parseISO } from "date-fns";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ClipboardList } from "lucide-react";
import {
  exportEmployeeEventsAction,
  getEmployeeDaysAction,
  getEmployeeEventsAction,
} from "@/app/actions/report-actions";
import { PageHeaderComposed } from "@/components/page-header";
import { useChoices } from "@/components/shared/choice-field";
import { EmployeeSelect } from "@/components/shared/employee-filter";
import { FilePreview } from "@/components/shared/file-preview";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableLoading } from "@/components/shared/table-loading";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { DayEvents } from "../components/day-events";
import { ReportDates, useReportAddress } from "../components/report-address";
import { ExportButton, ReportToolbar } from "../components/report-toolbar";
import {
  daysToCsv,
  formatClock,
  formatMinutes,
  getDayStatus,
  joinDays,
  personUrl,
  reportPermissions,
} from "../report";

export default function EmployeeReportPage({ id }: { id: number }) {
  return (
    <PermissionGuard permission={[reportPermissions.totals, reportPermissions.events]}>
      <EmployeeReport id={id} />
    </PermissionGuard>
  );
}

function EmployeeReport({ id }: { id: number }) {
  const { hasPermission } = useAuth();
  const canSeeDays = hasPermission(reportPermissions.totals);
  const canSeeEvents = hasPermission(reportPermissions.events);
  const router = useRouter();
  const address = useReportAddress();
  const period = address.getPeriod("month");
  const listUrl = `/reports/attendance?from=${period.start_date}&to=${period.end_date}`;

  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);

  const daysQuery = useQuery({
    queryKey: ["attendance-report-days", id, period],
    queryFn: async () => {
      const res = await getEmployeeDaysAction(id, period);
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    enabled: canSeeDays,
  });
  const eventsQuery = useQuery({
    queryKey: ["attendance-report-events", id, period],
    queryFn: async () => {
      const res = await getEmployeeEventsAction(id, period);
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    enabled: canSeeEvents,
  });

  const totals = daysQuery.data?.totals;
  const hasShift = daysQuery.data?.hasShift ?? true;
  const events = eventsQuery.data?.events;
  const person = totals ?? eventsQuery.data;
  const name = person?.full_name ?? "Attendance Report";
  const rows = joinDays(daysQuery.data?.days ?? null, events ?? []);
  const main = canSeeDays ? daysQuery : eventsQuery;

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Reports" },
    { label: "Attendance Report", href: listUrl },
    { label: person?.full_name ?? "Employee" },
  ]);

  const { data: active = [] } = useChoices("employees");
  const people = active.map((employee) => ({ value: String(employee.id), label: employee.name }));
  // Someone who left is not in the list of active employees
  if (person && !people.some(({ value }) => value === String(id))) {
    people.unshift({ value: String(id), label: [person.full_name, person.employee_id].filter(Boolean).join(" · ") });
  }

  const facts: [label: string, value: string | number][] = [];
  if (totals) {
    facts.push(
      ["Days present", totals.present_days],
      ["Late", formatMinutes(totals.late)],
      ["Left early", formatMinutes(totals.left_early)],
      ["Overtime", formatMinutes(totals.overtime)],
      ["Hours worked", totals.worked || "—"]
    );
  }
  if (events) facts.push(["Activities", events.filter(({ isActivity }) => isActivity).length]);

  const toggle = (date: string) =>
    setToggled((prev) => {
      const next = new Set(prev);
      if (!next.delete(date)) next.add(date);
      return next;
    });
  // A single day has nothing else to look at, so it starts open
  const isOpen = (date: string) => toggled.has(date) !== (rows.length === 1);

  const filename = `attendance_${person?.employee_id || id}`;
  const columns = 2 + (canSeeDays ? 6 : 0) + (canSeeEvents ? 1 : 0);

  return (
    <div className="flex flex-col gap-4">
      <PageHeaderComposed
        className="mb-2"
        showBack
        title={name}
        description={
          [person?.employee_id, totals?.department, totals?.branch].filter(Boolean).join(" · ") || undefined
        }
        actions={
          <>
            <EmployeeSelect
              options={people}
              value={String(id)}
              // Replaced, so that Back still goes to the list
              onChange={(chosen) => router.replace(chosen ? personUrl(chosen, period) : listUrl)}
            />
            <ReportDates period={period} onChange={address.change} />
          </>
        }
      />

      {facts.length > 0 && (
        <dl className="grid grid-cols-2 gap-4 rounded-xl bg-card p-4 tabular-nums sm:grid-cols-3 lg:grid-cols-6">
          {facts.map(([label, value]) => (
            <div key={label} className="space-y-0.5">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="table-container p-4">
        <ReportToolbar
          period={period}
          isFetching={daysQuery.isFetching || eventsQuery.isFetching}
          onRefresh={() => {
            if (canSeeDays) daysQuery.refetch();
            if (canSeeEvents) eventsQuery.refetch();
          }}
        >
          {canSeeDays && (
            <ExportButton
              label="Days CSV"
              filename={`${filename}_days`}
              period={period}
              disabled={!daysQuery.data}
              getCsv={async () => ({ success: true, csvText: daysToCsv(daysQuery.data!.days, hasShift) })}
            />
          )}
          {canSeeEvents && (
            <ExportButton
              label="Events CSV"
              filename={`${filename}_events`}
              period={period}
              disabled={!person}
              getCsv={() => exportEmployeeEventsAction(id, period)}
            />
          )}
        </ReportToolbar>

        {canSeeDays && daysQuery.data && eventsQuery.error && (
          <Alert variant="destructive" className="mb-4">
            {eventsQuery.error.message}
          </Alert>
        )}

        {main.error ? (
          <Alert variant="destructive">{main.error.message}</Alert>
        ) : main.isLoading ? (
          <TableLoading columns={columns} rows={8} />
        ) : rows.length === 0 ? (
          <TableEmpty icon={ClipboardList} title="Nothing found" description="Choose other dates to look further back." />
        ) : (
          // The events are as wide as this box, not as the table, so phones can read them without scrolling
          <div className="@container">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <span className="sr-only">Open</span>
                  </TableHead>
                  <TableHead>Date</TableHead>
                  {canSeeDays && (
                    <>
                      <TableHead>Status</TableHead>
                      <TableHead>Clock-in</TableHead>
                      <TableHead>Clock-out</TableHead>
                      <TableHead className="text-right">Late</TableHead>
                      <TableHead className="text-right">Overtime</TableHead>
                      <TableHead className="text-right">Hours worked</TableHead>
                    </>
                  )}
                  {canSeeEvents && <TableHead className="text-right">Events</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(({ date, day, events: dayEvents }) => {
                  const status = day && getDayStatus(day, hasShift);
                  const open = dayEvents.length > 0 && isOpen(date);
                  return (
                    <Fragment key={date}>
                      <TableRow className={cn("tabular-nums", main.isFetching && "opacity-70")}>
                        <TableCell>
                          {dayEvents.length > 0 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              aria-expanded={open}
                              aria-label={`Events of ${format(parseISO(date), "MMMM d")}`}
                              onClick={() => toggle(date)}
                            >
                              <ChevronRight className={cn("transition-transform", open && "rotate-90")} />
                            </Button>
                          )}
                        </TableCell>
                        <TableCell>{format(parseISO(date), "EEE, MMM d, yyyy")}</TableCell>
                        {canSeeDays && (
                          <>
                            <TableCell>
                              {status && <Badge variant={status.variant}>{status.label}</Badge>}
                              {status?.note && (
                                <div className="text-xs text-muted-foreground">{status.note}</div>
                              )}
                            </TableCell>
                            <TableCell>{formatClock(day?.record?.clock_in ?? null)}</TableCell>
                            <TableCell>{formatClock(day?.record?.clock_out ?? null)}</TableCell>
                            <TableCell className="text-right">{formatMinutes(day?.record?.late ?? 0)}</TableCell>
                            <TableCell className="text-right">{formatMinutes(day?.record?.overtime ?? 0)}</TableCell>
                            <TableCell className="text-right font-medium">{day?.record?.worked || "—"}</TableCell>
                          </>
                        )}
                        {canSeeEvents && (
                          <TableCell className="text-right">{events ? dayEvents.length || "—" : "…"}</TableCell>
                        )}
                      </TableRow>
                      {open && (
                        <TableRow className="hover:bg-transparent">
                          <TableCell colSpan={columns} className="p-0 whitespace-normal">
                            <div className="sticky left-0 w-[100cqw] bg-muted p-4">
                              <DayEvents
                                events={dayEvents}
                                onShowPhoto={(shown, index) => {
                                  setPhotos(shown);
                                  setPhotoIndex(index);
                                }}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {canSeeDays && rows.length > 0 && (
          <p className="pt-4 text-xs text-muted-foreground">
            &quot;No record&quot; means there is no clock-in. It can also be a holiday or a day off.
          </p>
        )}
      </div>

      <FilePreview
        files={photos.map((url, index) => ({ url, name: `Photo ${index + 1}`, type: "image/*" }))}
        index={photoIndex}
        onChange={setPhotoIndex}
      />
    </div>
  );
}
