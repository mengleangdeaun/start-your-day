import { format, parseISO } from "date-fns";
import type { LeaveEmployee, LeaveStatus } from "./leave";

export const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export type DayOffFrequency = "weekly" | "monthly" | "specific_dates";

export const frequencyOptions: { value: DayOffFrequency; label: string }[] = [
  { value: "weekly", label: "Every week" },
  { value: "monthly", label: "Some weeks of the month" },
  { value: "specific_dates", label: "Chosen dates" },
];

/** The CRM takes 5 as the last one of the month */
export const weekOptions = [
  { value: 1, label: "1st" },
  { value: 2, label: "2nd" },
  { value: 3, label: "3rd" },
  { value: 4, label: "4th" },
  { value: 5, label: "Last" },
];

export interface DayOffPattern {
  frequency: DayOffFrequency;
  days_off: string[];
  weeks_of_month: number[];
  /** "2026-12-31" */
  specific_dates: string[];
}

interface Period {
  effective_from: string;
  effective_to: string | null;
}

export interface DayOffPayload extends DayOffPattern, Period {
  employee_id: number;
  notes: string;
}

export interface DayOffEmployee extends LeaveEmployee {
  branch: string;
  department: string;
  shift: string;
  /** The day off set for this person that counts today */
  day_off: (DayOffPattern & Period & { id: number; notes: string }) | null;
  /** What the work shift gives, for someone without a day off of their own */
  shift_days_off: string[];
}

export interface DayOffRequest extends DayOffPattern, Period {
  id: number;
  employee: LeaveEmployee | null;
  current_days_off: string[];
  reason: string;
  status: LeaveStatus;
  approver: string;
  rejection_reason: string;
  created_at: string;
}

const formatDay = (day: string) => format(parseISO(day), "MMM d, yyyy");

const joinWords = (words: string[]) =>
  words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

/** Work shifts write their days in lower case, and in any order. */
export function formatWeekDays(days: string[]) {
  const names = days.map((day) => day.toLowerCase());
  return joinWords(weekDays.filter((day) => names.includes(day.toLowerCase()))) || "None";
}

/** "Every Sunday", "1st and last Saturday of the month" or "Jan 5, 2027 and Jan 9, 2027" */
export function formatDayOff({ frequency, days_off, weeks_of_month, specific_dates }: DayOffPattern) {
  if (frequency === "specific_dates") return joinWords([...specific_dates].sort().map(formatDay)) || "None";
  const days = formatWeekDays(days_off);
  if (days === "None") return days;
  if (frequency === "weekly") return `Every ${days}`;
  const weeks = weekOptions.filter(({ value }) => weeks_of_month.includes(value));
  const names = joinWords(weeks.map(({ label }) => label)).replace("and Last", "and last");
  return names ? `${names} ${days} of the month` : "None";
}

export const formatPeriod = ({ effective_from, effective_to }: Period) =>
  effective_to === effective_from
    ? formatDay(effective_from)
    : effective_to
      ? `${formatDay(effective_from)} – ${formatDay(effective_to)}`
      : `From ${formatDay(effective_from)}`;

/** The dates the CRM looks at. Chosen dates only count between these two, so they follow from the dates. */
export const periodOf = (pattern: DayOffPattern, from: string, to: string): Period =>
  pattern.frequency === "specific_dates"
    ? { effective_from: [...pattern.specific_dates].sort()[0], effective_to: [...pattern.specific_dates].sort().at(-1)! }
    : { effective_from: from, effective_to: to || null };

export function isPatternComplete({ frequency, days_off, weeks_of_month, specific_dates }: DayOffPattern) {
  if (frequency === "specific_dates") return specific_dates.length > 0;
  return days_off.length > 0 && (frequency === "weekly" || weeks_of_month.length > 0);
}
