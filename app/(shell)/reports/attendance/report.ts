import { addDays, format, isValid, parseISO } from "date-fns";
import { cambodiaDay, getThisMonth, getToday } from "@/lib/today";

/** One employee over the chosen dates. The minutes are totals. */
export interface EmployeeTotals {
  id: number;
  full_name: string;
  employee_id: string;
  profile_image_url: string | null;
  branch: string;
  department: string;
  present_days: number;
  late: number;
  left_early: number;
  overtime: number;
  /** As the CRM writes it: "168h 05m". Empty for none. */
  worked: string;
}

/** One day of one employee */
export interface AttendanceDay {
  date: string;
  /** What the CRM makes of the day. "off" is also every day of someone without a shift. */
  type: "present" | "absent" | "holiday" | "leave" | "off";
  holiday: string | null;
  leave: string | null;
  record: {
    /** "08:05" */
    clock_in: string | null;
    clock_out: string | null;
    late: number;
    overtime: number;
    worked: string;
  } | null;
}

/** A clock-in, a break, a clock-out or an activity */
export interface ReportEvent {
  id: string;
  time: string;
  date: string;
  isActivity: boolean;
  label: string;
  note: string;
  status: string | null;
  /** A branch or place, or a map position: "11.55,104.92" */
  place: string;
  /** The map position of a place that also has a name */
  position: string;
  photos: string[];
}

export interface FeedEvent extends ReportEvent {
  employee: {
    id: number;
    full_name: string;
    employee_id: string;
    profile_image_url: string | null;
    job: string;
  };
}

export interface Period {
  start_date: string;
  end_date: string;
}

export const reportPermissions = {
  totals: "view_attendance_report",
  feed: "view_action_overview_report",
  events: "view_action_report",
};

/** The CRM puts the sort field straight into its query, so only these are sent. */
export const sortOptions = [
  { value: "full_name asc", label: "Name A–Z" },
  { value: "full_name desc", label: "Name Z–A" },
  { value: "total_late desc", label: "Most late" },
  { value: "total_early_departure desc", label: "Most left early" },
  { value: "total_overtime desc", label: "Most overtime" },
  { value: "total_work_hours desc", label: "Most hours" },
  { value: "present_days asc", label: "Fewest days" },
];

export const toDay = (date: Date) => format(date, "yyyy-MM-dd");

export const isDay = (value?: string | null): value is string =>
  Boolean(value) && /^\d{4}-\d{2}-\d{2}$/.test(value!) && isValid(parseISO(value!));

/** The dates in the address, or else today or this month. The CRM counts days to come as absent, so it ends today. */
export function getPeriod(from: string | null, to: string | null, start: "today" | "month"): Period {
  const today = cambodiaDay();
  if (!isDay(from) || !isDay(to) || from > to || from > today) {
    const { from: first, to: last } = start === "today" ? getToday() : getThisMonth();
    return { start_date: toDay(first), end_date: toDay(last) };
  }
  return { start_date: from, end_date: to < today ? to : today };
}

/** For every page of "By time" the CRM loads all events of the period, so a long one is for one employee only. */
export const isTooLong = ({ start_date, end_date }: Period, employeeId: string) =>
  !employeeId && toDay(addDays(parseISO(start_date), 31)) <= end_date;

export const formatPeriod = ({ start_date, end_date }: Period) =>
  [...new Set([start_date, end_date])].map((day) => format(parseISO(day), "MMM d, yyyy")).join(" – ");

/** "2h 05m", as the CRM writes hours, or "5m" */
export const formatMinutes = (minutes: number) => {
  if (!minutes) return "—";
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
};

/** A CRM time, or "17:05", as "05:05 PM" in Cambodia */
export const formatClock = (value: string | null) =>
  value
    ? new Date(value.length === 5 ? `2000-01-01T${value}:00+07:00` : value).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Phnom_Penh",
      })
    : "—";

export interface ReportDay {
  date: string;
  /** Null for people who may only see events */
  day: AttendanceDay | null;
  events: ReportEvent[];
}

/** One row per day, the newest first. Without the attendance days, only days with events are known. */
export function joinDays(days: AttendanceDay[] | null, events: ReportEvent[]): ReportDay[] {
  const rows = new Map<string, ReportDay>(days?.map((day) => [day.date, { date: day.date, day, events: [] }]));
  for (const event of events) {
    if (!rows.has(event.date)) rows.set(event.date, { date: event.date, day: null, events: [] });
    rows.get(event.date)!.events.push(event);
  }
  return [...rows.values()].sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Never "Absent": the CRM report misses holidays for everyone, days off that were agreed on,
 * and some long leaves, so a day without a clock-in may be a free day.
 */
export function getDayStatus(day: AttendanceDay, hasShift: boolean) {
  // On a day off or a holiday that someone worked, the note says so
  const note = day.holiday ?? day.leave ?? "";
  if (day.record) {
    return { label: "Present", variant: "success", note: note || (day.type === "off" && hasShift ? "Day off" : "") } as const;
  }
  if (day.type === "holiday") return { label: "Holiday", variant: "info", note } as const;
  if (day.type === "leave") return { label: "Leave", variant: "info", note } as const;
  if (day.type === "off" && hasShift) return { label: "Day off", variant: "secondary", note } as const;
  if (day.date === cambodiaDay()) return { label: "Not yet", variant: "secondary", note } as const;
  return { label: "No record", variant: "warning", note } as const;
}

/** Excel runs a cell that starts with one of these as a formula. */
const toCell = (value: string | number) =>
  `"${String(value).replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;

export function daysToCsv(days: AttendanceDay[], hasShift: boolean) {
  const rows = days.map((day) => {
    const { label, note } = getDayStatus(day, hasShift);
    const { record } = day;
    return [day.date, label, note, record?.clock_in ?? "", record?.clock_out ?? "", record?.late ?? "", record?.overtime ?? "", record?.worked ?? ""];
  });
  return [["Date", "Status", "Note", "Clock-in", "Clock-out", "Late (min)", "Overtime (min)", "Hours worked"], ...rows]
    .map((row) => row.map(toCell).join(","))
    .join("\r\n");
}

export const personUrl = (id: number | string, { start_date, end_date }: Period) =>
  `/reports/attendance/${id}?from=${start_date}&to=${end_date}`;
