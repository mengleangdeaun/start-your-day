"use client";

import React, { useState } from "react";
import { keepPreviousData, useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { RefreshCcw } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cambodiaDay } from "@/lib/today";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useChoices } from "@/components/shared/choice-field";
import { DatePicker } from "@/components/shared/date-picker";
import { type DateRangePreset, DateRangePicker } from "@/components/shared/date-range-picker";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { getDaySummaryAction, getPeriodSummaryAction } from "@/app/actions/attendance-actions";
import { getPeriod, toDay } from "@/app/(shell)/reports/attendance/report";

import { type DaySummary, type DayType, type PeriodSummary, isOverThreeMonths, lastDays } from "./attendance-dashboard";
import { DayBars } from "./components/day-bars";
import { DayStats } from "./components/day-stats";
import { DepartmentBars } from "./components/department-bars";
import { PeopleDialog } from "./components/people-dialog";
import { TopFive } from "./components/top-five";
import { WeekdayTable } from "./components/weekday-table";

const periodPresets: DateRangePreset[] = [
  { label: "This week", value: "week" },
  { label: "This month", value: "month" },
  { label: "Last 30 days", value: -30 },
  { label: "Last 90 days", value: -89 },
];

export default function AttendanceDashboardPage() {
  return (
    <PermissionGuard permission="view_attendance">
      <AttendanceDashboard />
    </PermissionGuard>
  );
}

function AttendanceDashboard() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Time & Attendance" }, { label: "Attendance Dashboard" }]);

  const today = cambodiaDay();
  const queryClient = useQueryClient();
  const isFetching = useIsFetching({ queryKey: ["attendance-dashboard"] }) > 0;
  const [branchId, setBranchId] = useState("");
  const [day, setDay] = useState(today);
  const [period, setPeriod] = useState(() => getPeriod(null, null, "month"));
  const [listType, setListType] = useState<DayType>("present");
  const [isListOpen, setIsListOpen] = useState(false);

  const { data: branches = [] } = useChoices("branches");
  const dayQuery = useQuery<DaySummary>({
    queryKey: ["attendance-dashboard", "day", day, branchId],
    queryFn: async () => {
      const res = await getDaySummaryAction(day, branchId);
      if (!res.success || !res.data) throw new Error(res.error);
      return res.data;
    },
    // The bars of the last 14 days stay while another day loads
    placeholderData: keepPreviousData,
  });
  const isTooLong = isOverThreeMonths(period);
  const periodQuery = useQuery<PeriodSummary>({
    queryKey: ["attendance-dashboard", "period", period, branchId],
    queryFn: async () => {
      const res = await getPeriodSummaryAction(period, branchId);
      if (!res.success || !res.data) throw new Error(res.error);
      return res.data;
    },
    enabled: !isTooLong,
  });
  // Never the numbers of another day
  const summary = dayQuery.isPlaceholderData ? undefined : dayQuery.data;

  return (
    <div className="flex flex-col gap-4">
      <PageHeaderComposed
        title="Attendance Dashboard"
        description="Who is here, who is not, and when people come and go."
        className="pb-0"
        actions={
          <>
            <div className="w-44">
              <SearchableSelect
                options={[
                  { value: "", label: "All branches" },
                  ...branches.map(({ id, name }) => ({ value: String(id), label: name })),
                ]}
                value={branchId}
                onChange={setBranchId}
                placeholder="All branches"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => queryClient.invalidateQueries({ queryKey: ["attendance-dashboard"] })}
              disabled={isFetching}
            >
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
          </>
        }
      />

      <section aria-labelledby="day-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="day-title" className="text-lg font-semibold">
            {day === today ? "Today" : format(parseISO(day), "EEEE, MMM d")}
          </h2>
          <div className="flex gap-2">
            {day !== today && (
              <Button variant="ghost" onClick={() => setDay(today)}>
                Back to today
              </Button>
            )}
            <div className="w-40">
              <DatePicker value={day} onChange={(value) => setDay(value || today)} maxDate={parseISO(today)} align="end" />
            </div>
          </div>
        </div>

        {dayQuery.error ? (
          <Alert variant="destructive">{dayQuery.error.message}</Alert>
        ) : (
          <>
            <DayStats
              summary={summary}
              isToday={day === today}
              onOpen={(type) => {
                setListType(type);
                setIsListOpen(true);
              }}
            />
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Last 14 days</CardTitle>
                  <CardDescription>How many people came. Click a day to see it.</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  {dayQuery.data ? (
                    <DayBars days={lastDays(dayQuery.data.trend, today)} chosen={day} onChoose={setDay} />
                  ) : (
                    <Skeleton className="h-52" />
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Present per department</CardTitle>
                  <CardDescription>{format(parseISO(day), "MMM d, yyyy")}</CardDescription>
                </CardHeader>
                <CardContent>
                  {!summary ? (
                    <Skeleton className="h-52" />
                  ) : summary.departments.length === 0 ? (
                    <p className="py-12 text-center text-muted-foreground">Nobody came on this day.</p>
                  ) : (
                    <DepartmentBars departments={summary.departments} />
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="period-title" className="mt-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="period-title" className="text-lg font-semibold">
            Over a period
          </h2>
          <DateRangePicker
            className="w-64"
            align="end"
            value={{ from: parseISO(period.start_date), to: parseISO(period.end_date) }}
            onChange={(range) =>
              setPeriod(getPeriod(range?.from ? toDay(range.from) : null, range?.to ? toDay(range.to) : null, "month"))
            }
            presets={periodPresets}
            maxDate={parseISO(today)}
            showClear={false}
          />
        </div>
        {isTooLong ? (
          <Alert>Choose 3 months or less.</Alert>
        ) : periodQuery.error ? (
          <Alert variant="destructive">{periodQuery.error.message}</Alert>
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <TopFive summary={periodQuery.data} />
            <WeekdayTable summary={periodQuery.data} />
          </div>
        )}
      </section>

      <PeopleDialog
        type={listType}
        day={day}
        isToday={day === today}
        branchId={branchId}
        branchName={branches.find(({ id }) => String(id) === branchId)?.name ?? ""}
        open={isListOpen}
        onOpenChange={setIsListOpen}
      />
    </div>
  );
}
