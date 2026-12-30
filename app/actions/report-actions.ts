"use server";

import { fetchWithAuth, getCrm, getCrmPage, toQueryString } from "@/lib/crm-api";
import {
  type AttendanceDay,
  type EmployeeTotals,
  type FeedEvent,
  isDay,
  isTooLong,
  type Period,
  type ReportEvent,
  sortOptions,
} from "@/app/(shell)/reports/attendance/report";

interface TotalsFilters extends Period {
  search: string;
  branch_id: string;
  department_id: string;
}

interface FeedFilters extends Period {
  search: string;
  employee_id: string;
  branch_id: string;
  designation_id: string;
}

type Result<Data> = { success: boolean; data?: Data; error?: string };
type CsvResult = { success: boolean; csvText?: string; error?: string };

const wrongDates: Result<never> = { success: false, error: "Choose other dates" };
const isPeriod = ({ start_date, end_date }: Period) =>
  isDay(start_date) && isDay(end_date) && start_date <= end_date;

/* eslint-disable @typescript-eslint/no-explicit-any -- rows as the CRM sends them */

const toTotals = (row: any): EmployeeTotals => ({
  id: row.id,
  full_name: row.full_name,
  employee_id: row.employee_code ?? "",
  profile_image_url: row.profile_image_url ?? null,
  branch: row.branch?.name ?? "",
  department: row.department?.name ?? "",
  // Sums come as text
  present_days: Number(row.present_days),
  late: Number(row.total_late),
  left_early: Number(row.total_early_departure),
  overtime: Number(row.total_overtime),
  worked: Number(row.total_work_hours) > 0 ? row.formatted_work_time : "",
});

const toDayRow = (row: any): AttendanceDay => ({
  date: row.date,
  type: row.type,
  holiday: row.holiday ?? null,
  leave: row.leave ?? null,
  record: row.record && {
    clock_in: row.record.clock_in ?? null,
    clock_out: row.record.clock_out ?? null,
    late: row.record.late_minutes,
    overtime: row.record.overtime_minutes,
    worked: row.record.total_hours > 0 ? row.record.formatted_duration : "",
  },
});

const toEvent = (row: any): ReportEvent => ({
  id: row.id,
  time: row.time,
  date: row.date,
  isActivity: row.type === "activity",
  label: row.label ?? "",
  // For a clock-in or clock-out the CRM writes the status here again
  note: row.type === "activity" ? row.description ?? "" : "",
  status: row.status ?? null,
  // "," is an activity without a position
  place: ["N/A", ","].includes(row.location) ? "" : row.location ?? "",
  position: row.latitude && row.longitude ? `${row.latitude},${row.longitude}` : "",
  photos: row.attachments ?? [],
});

const toFeedEvent = (row: any): FeedEvent => ({
  ...toEvent(row),
  employee: {
    id: row.employee.id,
    full_name: row.employee.full_name,
    employee_id: row.employee.employee_id ?? "",
    profile_image_url: row.employee.profile_image ?? null,
    job: [row.employee.designation, row.employee.branch].filter((name) => name && name !== "N/A").join(" · "),
  },
});

/* eslint-enable @typescript-eslint/no-explicit-any */

async function getCsv(endpoint: string, error: string): Promise<CsvResult> {
  try {
    const response = await fetchWithAuth(endpoint);
    return response.ok ? { success: true, csvText: await response.text() } : { success: false, error };
  } catch (cause) {
    console.error(`GET ${endpoint} error:`, cause);
    return { success: false, error };
  }
}

export async function getTotalsAction({ sort, ...filters }: TotalsFilters & { sort: string; page: number; limit: number }) {
  if (!isPeriod(filters) || !sortOptions.some(({ value }) => value === sort)) return wrongDates;
  const [sort_by, sort_dir] = sort.split(" ");
  return getCrmPage(
    `/attendance/report/summary${toQueryString({ ...filters, sort_by, sort_dir })}`,
    "Failed to load the report",
    toTotals
  );
}

export async function exportTotalsAction(filters: TotalsFilters) {
  if (!isPeriod(filters)) return wrongDates;
  return getCsv(`/attendance/report/summary/export${toQueryString({ ...filters })}`, "Failed to export the report");
}

export async function getFeedAction(filters: FeedFilters & { page: number; per_page: number }) {
  if (!isPeriod(filters) || isTooLong(filters, filters.employee_id)) return wrongDates;
  return getCrmPage(`/hr/action-report/overview${toQueryString({ ...filters })}`, "Failed to load the report", toFeedEvent);
}

export async function exportFeedAction(filters: FeedFilters) {
  if (!isPeriod(filters) || isTooLong(filters, filters.employee_id)) return wrongDates;
  return getCsv(`/hr/action-report/overview/export${toQueryString({ ...filters })}`, "Failed to export the report");
}

/** The totals are the person's row in the list of everyone, so both pages show the same numbers. */
export async function getEmployeeDaysAction(
  id: number,
  { start_date, end_date }: Period
): Promise<Result<{ totals: EmployeeTotals; hasShift: boolean; days: AttendanceDay[] }>> {
  const period = { start_date, end_date };
  if (!isPeriod(period)) return wrongDates;
  const fallback = "Failed to load the report";

  const summary = await getCrm(
    `/attendance/report/summary${toQueryString({ ...period, scope: "employee", employee_id: Number(id) })}`,
    fallback
  );
  if (!summary.success) return { success: false, error: summary.error };
  const row = summary.data.data[0];
  if (!row) return { success: false, error: "Employee not found" };

  // This one wants the ulid
  const timeline = await getCrm(`/attendance/report/timeline/${row.ulid}${toQueryString(period)}`, fallback);
  if (!timeline.success) return { success: false, error: timeline.error };
  return {
    success: true,
    data: {
      totals: toTotals(row),
      hasShift: timeline.data.employee.working_shift !== "N/A",
      days: timeline.data.timeline.map(toDayRow),
    },
  };
}

export async function getEmployeeEventsAction(
  id: number,
  { start_date, end_date }: Period
): Promise<Result<{ full_name: string; employee_id: string; events: ReportEvent[] }>> {
  const period = { start_date, end_date };
  if (!isPeriod(period)) return wrongDates;
  const res = await getCrm(
    `/hr/action-report${toQueryString({ ...period, employee_id: Number(id) })}`,
    "Failed to load the activities"
  );
  if (!res.success) return { success: false, error: res.error };
  const { employee, actions } = res.data;
  return {
    success: true,
    data: { full_name: employee.full_name, employee_id: employee.employee_id ?? "", events: actions.map(toEvent) },
  };
}

export async function exportEmployeeEventsAction(id: number, { start_date, end_date }: Period) {
  const period = { start_date, end_date };
  if (!isPeriod(period)) return wrongDates;
  return getCsv(
    `/hr/action-report/export${toQueryString({ ...period, employee_id: Number(id) })}`,
    "Failed to export the activities"
  );
}
