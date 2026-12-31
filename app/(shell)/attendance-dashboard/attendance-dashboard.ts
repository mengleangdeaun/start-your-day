import { addMonths, format, parseISO, subDays } from "date-fns";

import { statusKey, statuses } from "@/app/(shell)/attendance/attendance-status";
import { type Period, formatMinutes } from "@/app/(shell)/reports/attendance/report";

export const dayTypes = [
  { type: "present", label: "Present" },
  { type: "absent", label: "Absent" },
  { type: "day_off", label: "Day off or leave" },
  { type: "holiday", label: "Holiday" },
] as const;

export type DayType = (typeof dayTypes)[number]["type"];

export interface NameCount {
  name: string;
  count: number;
}

export interface DaySummary {
  total: number;
  counts: Record<DayType, number>;
  departments: NameCount[];
  /** Always the last 14 days, as the CRM names them: "Dec 24". Days without a clock-in are left out. */
  trend: NameCount[];
}

export interface DayPerson {
  id: number;
  full_name: string;
  employee_id: string;
  profile_image_url: string | null;
  department: string;
  branch: string;
  /** "08:05", for present people */
  clock_in: string | null;
}

export const boards = [
  { key: "performance", label: "Best attendance" },
  { key: "overtime", label: "Most overtime" },
  { key: "early_arrival", label: "Came early" },
  { key: "stay_late", label: "Stayed late" },
  { key: "late_arrival", label: "Came late" },
  { key: "early_departure", label: "Left early" },
] as const;

export type BoardKey = (typeof boards)[number]["key"];

export interface BoardPerson {
  full_name: string;
  employee_id: string;
  profile_image_url: string | null;
  score: number;
  present_days: number;
}

/** How often something happened on a weekday ("Monday") */
export interface HourCount {
  hour: number;
  day_name: string;
  count: number;
}
export interface StatusCount {
  status: string;
  day_name: string;
  count: number;
}

export interface PeriodSummary {
  boards: Record<BoardKey, BoardPerson[]>;
  clock_in: HourCount[];
  clock_out: HourCount[];
  statuses: StatusCount[];
}

/** The CRM goes through every person and day: a whole year takes it about 20 seconds */
export const isOverThreeMonths = ({ start_date, end_date }: Period) =>
  format(addMonths(parseISO(start_date), 3), "yyyy-MM-dd") <= end_date;

/** The last 14 days up to today, also those the CRM leaves out */
export const lastDays = (trend: NameCount[], today: string) =>
  Array.from({ length: 14 }, (_, index) => {
    const date = subDays(parseISO(today), 13 - index);
    const name = format(date, "MMM dd");
    return { day: format(date, "yyyy-MM-dd"), count: trend.find((item) => item.name === name)?.count ?? 0 };
  });

export const formatScore = (board: BoardKey, score: number) =>
  board === "performance" ? `${score.toLocaleString("en-US")} points` : formatMinutes(score);

export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export interface WeekdayRow {
  label: string;
  /** From Monday to Sunday */
  counts: number[];
}

const toRow = (label: string, items: { day_name: string; count: number }[]): WeekdayRow => ({
  label,
  counts: weekdays.map((day) => items.reduce((sum, item) => (item.day_name === day ? sum + item.count : sum), 0)),
});

/** One row for each hour, from the first to the last one with a clock-in */
export function hourRows(items: HourCount[]): WeekdayRow[] {
  if (items.length === 0) return [];
  const hours = items.map(({ hour }) => hour);
  const first = Math.min(...hours);
  return Array.from({ length: Math.max(...hours) - first + 1 }, (_, index) => {
    const hour = first + index;
    return toRow(`${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`, items.filter((item) => item.hour === hour));
  });
}

/** One row for each status, whichever way the CRM writes it */
export function statusRows(items: StatusCount[]): WeekdayRow[] {
  const known = items.filter(({ status }) => status !== "-");
  const others = known.map(({ status }) => statusKey(status)).filter((key) => !statuses[key]);
  return [...Object.keys(statuses), ...new Set(others)]
    .map((key) => toRow(statuses[key]?.label ?? key, known.filter(({ status }) => statusKey(status) === key)))
    .filter(({ counts }) => counts.some(Boolean));
}
