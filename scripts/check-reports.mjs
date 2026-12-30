// Run: node scripts/check-reports.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { daysToCsv, formatClock, formatMinutes, formatPeriod, getDayStatus, getPeriod, isTooLong, joinDays } = await import(
  "../app/(shell)/reports/attendance/report.ts"
);
const { cambodiaDay } = await import("../lib/today.ts");

const today = cambodiaDay();
const month = { start_date: `${today.slice(0, 8)}01`, end_date: today };
const period = (start_date, end_date) => ({ start_date, end_date });

// Dates of the address: never after today, and wrong ones are left out
assert.deepEqual(getPeriod(null, null, "today"), period(today, today));
assert.deepEqual(getPeriod(null, null, "month"), month);
assert.deepEqual(getPeriod("2026-01-05", "2026-01-09", "today"), period("2026-01-05", "2026-01-09"));
assert.deepEqual(getPeriod("2026-01-05", "2999-01-01", "today"), period("2026-01-05", today));
for (const [from, to] of [["2999-01-01", "2999-02-01"], ["2026-01-09", "2026-01-05"], ["2026-02-31x", "2026-03-01"], ["2026-13-01", "2026-13-02"], ["2026-01-05", null]]) {
  assert.deepEqual(getPeriod(from, to, "month"), month, `${from} ${to}`);
}

assert.equal(isTooLong(period("2026-01-01", "2026-01-31"), ""), false);
assert.equal(isTooLong(period("2026-01-01", "2026-02-01"), ""), true);
assert.equal(isTooLong(period("2026-01-01", "2026-12-31"), "11"), false);

assert.equal(formatPeriod(period("2026-01-05", "2026-01-05")), "Jan 5, 2026");
assert.equal(formatPeriod(period("2026-01-05", "2026-02-01")), "Jan 5, 2026 – Feb 1, 2026");
assert.equal(formatMinutes(0), "—");
assert.equal(formatMinutes(5), "5m");
assert.equal(formatMinutes(125), "2h 05m");
assert.equal(formatClock("17:05"), "05:05 PM");
assert.equal(formatClock("2026-12-30T01:00:00.000000Z"), "08:00 AM");
assert.equal(formatClock(null), "—");

const record = { clock_in: "08:05", clock_out: "17:00", late: 5, overtime: 0, worked: "8h 55m" };
const day = (changes) => ({ date: "2026-01-05", type: "absent", holiday: null, leave: null, record: null, ...changes });
const status = (changes, hasShift = true) => {
  const { label, note } = getDayStatus(day(changes), hasShift);
  return [label, note];
};
assert.deepEqual(status({}), ["No record", ""]);
assert.deepEqual(status({ date: today }), ["Not yet", ""]);
assert.deepEqual(status({ type: "present", record }), ["Present", ""]);
assert.deepEqual(status({ type: "off" }), ["Day off", ""]);
assert.deepEqual(status({ type: "off", record }), ["Present", "Day off"]);
assert.deepEqual(status({ type: "holiday", holiday: "New Year" }), ["Holiday", "New Year"]);
assert.deepEqual(status({ type: "holiday", holiday: "New Year", record }), ["Present", "New Year"]);
assert.deepEqual(status({ type: "leave", leave: "Annual leave" }), ["Leave", "Annual leave"]);
// Without a shift the CRM calls every day "off"
assert.deepEqual(status({ type: "off" }, false), ["No record", ""]);
assert.deepEqual(status({ type: "off", record }, false), ["Present", ""]);

const event = (id, date) => ({ id, date });
const days = [day({ date: "2026-01-05" }), day({ date: "2026-01-06" })];
const ids = (rows) => rows.map((row) => [row.date, row.day !== null, ...row.events.map(({ id }) => id)]);
assert.deepEqual(ids(joinDays(days, [event("a", "2026-01-05"), event("b", "2026-01-05")])), [
  ["2026-01-06", true],
  ["2026-01-05", true, "a", "b"],
]);
assert.deepEqual(ids(joinDays(null, [event("a", "2026-01-05"), event("b", "2026-01-07")])), [
  ["2026-01-07", false, "b"],
  ["2026-01-05", false, "a"],
]);

const csv = daysToCsv([day({ type: "present", record }), day({ type: "leave", leave: '=1+1 "x"' })], true).split("\r\n");
assert.equal(csv[1], '"2026-01-05","Present","","08:05","17:00","5","0","8h 55m"');
assert.equal(csv[2], `"2026-01-05","Leave","'=1+1 ""x""","","","","",""`);

console.log("Reports OK");
