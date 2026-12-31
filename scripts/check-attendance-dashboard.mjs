// Run: node scripts/check-attendance-dashboard.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { formatScore, hourRows, isOverThreeMonths, lastDays, statusRows } = await import("../app/(shell)/attendance-dashboard/attendance-dashboard.ts");
const { toCsv } = await import("../lib/to-csv.ts");
const { parseCsv } = await import("../lib/parse-csv.ts");

// 14 days up to today, over a new year, with 0 for the days the CRM leaves out
const days = lastDays([{ name: "Dec 24", count: 40 }, { name: "Jan 02", count: 7 }], "2027-01-02");
assert.equal(days.length, 14);
assert.deepEqual([days[0], days[4], days[13]], [
  { day: "2026-12-20", count: 0 }, { day: "2026-12-24", count: 40 }, { day: "2027-01-02", count: 7 },
]);

const isTooLong = (start_date, end_date) => isOverThreeMonths({ start_date, end_date });
assert.deepEqual([isTooLong("2026-08-01", "2026-10-31"), isTooLong("2026-08-01", "2026-11-01"), isTooLong("2026-10-03", "2026-12-31")], [false, true, false]);

assert.equal(formatScore("performance", 1700), "1,700 points");
assert.equal(formatScore("overtime", 125), "2h 05m");

// Every hour between the first and the last one, from Monday to Sunday
const hours = hourRows([{ hour: 11, day_name: "Sunday", count: 2 }, { hour: 13, day_name: "Monday", count: 5 }]);
assert.deepEqual(hours.map(({ label }) => label), ["11 AM", "12 PM", "1 PM"]);
assert.deepEqual(hours[0].counts, [0, 0, 0, 0, 0, 0, 2]);
assert.deepEqual(hours[2].counts, [5, 0, 0, 0, 0, 0, 0]);
assert.deepEqual(hourRows([]), []);

// Both ways the CRM writes a status are one row
const rows = statusRows([
  { status: "Day Off", day_name: "Sunday", count: 9 },
  { status: "In-On time", day_name: "Monday", count: 3 },
  { status: "On Time", day_name: "Monday", count: 4 },
  { status: "-", day_name: "Monday", count: 8 },
  { status: "Something new", day_name: "Friday", count: 1 },
]);
assert.deepEqual(rows.map(({ label, counts }) => [label, Math.max(...counts)]), [["On time", 7], ["Day off", 9], ["something new", 1]]);

// A CSV file: quotes and commas stay, and Excel runs nothing
assert.equal(toCsv([["a", 'say "hi", you'], ["=1+1", "សុខ"]]), '"a","say ""hi"", you"\r\n"\'=1+1","សុខ"');
assert.deepEqual(parseCsv(toCsv([["Name"], ['Sok "D", Dara']])), [{ Name: 'Sok "D", Dara' }]);

console.log("Attendance dashboard OK");
