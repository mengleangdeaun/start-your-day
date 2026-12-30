export const shiftDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type ShiftDay = (typeof shiftDays)[number];

export type DayKind = "off" | "continuous" | "split";

export const dayKindOptions: { value: DayKind; label: string }[] = [
  { value: "off", label: "Day off" },
  { value: "continuous", label: "Clock in and out once" },
  { value: "split", label: "Clock out for the break" },
];

/** Times are "08:00", or "" when they are not used */
export interface DayHours {
  kind: DayKind;
  start: string;
  end: string;
  has_break: boolean;
  break_start: string;
  break_end: string;
}
export type ShiftHours = Record<ShiftDay, DayHours>;

export interface WorkingShiftPayload {
  name: string;
  description: string;
  hours: ShiftHours;
  status: boolean;
}
export type WorkingShift = WorkingShiftPayload & { id: number };

const dayOff: DayHours = { kind: "off", start: "", end: "", has_break: false, break_start: "", break_end: "" };
const workDay: DayHours = { ...dayOff, kind: "continuous", start: "08:00", end: "17:00" };

const forEachDay = (make: (day: ShiftDay) => DayHours) =>
  Object.fromEntries(shiftDays.map((day) => [day, make(day)])) as ShiftHours;

export const newHours = forEachDay((day) => (day === "saturday" || day === "sunday" ? dayOff : workDay));

export const hasBreak = (day: DayHours) => day.kind === "split" || (day.kind === "continuous" && day.has_break);

/** Why the CRM would refuse this day. It can't save a shift that ends after midnight. */
export function dayProblem(day: DayHours) {
  if (day.kind === "off") return null;
  if (!day.start || !day.end) return "Fill in the start and the end.";
  if (day.end <= day.start) return "The end must be later on the same day.";
  if (!hasBreak(day)) return null;
  if (!day.break_start || !day.break_end) return "Fill in the break.";
  if (day.break_start <= day.start || day.break_end >= day.end) return "The break must be inside the working hours.";
  if (day.break_end <= day.break_start) return "The break must end after it starts.";
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- as the CRM saved it, and older shifts miss some of it
export function fromCrmShift(row: any): ShiftHours {
  const time = (value: unknown) => (typeof value === "string" ? value.slice(0, 5) : "");
  return forEachDay((name) => {
    const day = row.working_days?.[name];
    if (!day?.is_working) return dayOff;
    return {
      // One day can differ from the rest of the shift
      kind: (day.day_shift_type || row.shift_type) === "split" ? "split" : "continuous",
      start: time(day.start_time),
      end: time(day.end_time),
      has_break: Boolean(day.has_break),
      break_start: time(day.break_start),
      break_end: time(day.break_end),
    };
  });
}

export function toCrmShift(hours: ShiftHours) {
  const working_days = Object.fromEntries(
    shiftDays.map((name) => {
      const day = hours[name];
      const works = day.kind !== "off";
      const rests = hasBreak(day);
      return [
        name,
        {
          is_working: works,
          start_time: works ? day.start : null,
          end_time: works ? day.end : null,
          has_break: rests,
          break_start: rests ? day.break_start : null,
          break_end: rests ? day.break_end : null,
          day_shift_type: works ? day.kind : null,
        },
      ];
    })
  );
  const isSplit = shiftDays.some((name) => hours[name].kind === "split");
  return { shift_type: isSplit ? "split" : "continuous", working_days };
}

const shortName = (day: ShiftDay) => day[0].toUpperCase() + day.slice(1, 3);

/** One line for each run of days with the same hours: "Mon – Fri 08:00 – 17:00" */
export function formatHours(hours: ShiftHours) {
  const text = (day: ShiftDay) => (hours[day].kind === "off" ? "" : `${hours[day].start} – ${hours[day].end}`);
  const runs: { from: ShiftDay; to: ShiftDay; text: string }[] = [];
  for (const day of shiftDays) {
    const run = runs.at(-1);
    if (run?.text === text(day)) run.to = day;
    else runs.push({ from: day, to: day, text: text(day) });
  }
  return runs
    .filter((run) => run.text)
    .map(({ from, to, text }) => `${from === to ? shortName(from) : `${shortName(from)} – ${shortName(to)}`} ${text}`);
}
