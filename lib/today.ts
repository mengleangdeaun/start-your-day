import { parseISO, startOfMonth } from "date-fns";

/** The day in Cambodia, as in the CRM ("2026-12-28"). The server or visitor may be on another clock. */
export const cambodiaDay = (date = new Date()) =>
  date.toLocaleDateString("en-CA", { timeZone: "Asia/Phnom_Penh" });

export function getToday() {
  const day = parseISO(cambodiaDay());
  return { from: day, to: day };
}

/** From the 1st to today. */
export function getThisMonth() {
  const { to } = getToday();
  return { from: startOfMonth(to), to };
}

/** For CRM dates such as a closing date, which is itself still open. */
export const isPastDay = (value?: string | null) =>
  Boolean(value) && cambodiaDay(new Date(value!)) < cambodiaDay();
