// Run: node scripts/check-day-off.mjs
import assert from "node:assert/strict";
import { formatDayOff, formatPeriod, formatWeekDays, isPatternComplete, periodOf } from "../app/(shell)/leave/day-off.ts";

const pattern = (frequency, days_off = [], weeks_of_month = [], specific_dates = []) =>
  ({ frequency, days_off, weeks_of_month, specific_dates });

assert.equal(formatWeekDays(["sunday", "saturday"]), "Saturday and Sunday");
assert.equal(formatWeekDays([]), "None");

assert.equal(formatDayOff(pattern("weekly", ["Sunday"])), "Every Sunday");
assert.equal(formatDayOff(pattern("weekly")), "None");
assert.equal(formatDayOff(pattern("monthly", ["Saturday"], [5, 1])), "1st and last Saturday of the month");
assert.equal(formatDayOff(pattern("monthly", ["Saturday"], [5])), "Last Saturday of the month");
assert.equal(formatDayOff(pattern("monthly", ["Saturday"])), "None");
const dates = pattern("specific_dates", [], [], ["2027-01-20", "2027-01-05"]);
assert.equal(formatDayOff(dates), "Jan 5, 2027 and Jan 20, 2027");

assert.equal(formatPeriod({ effective_from: "2027-01-05", effective_to: null }), "From Jan 5, 2027");
assert.equal(formatPeriod({ effective_from: "2027-01-05", effective_to: "2027-01-05" }), "Jan 5, 2027");
assert.equal(formatPeriod({ effective_from: "2027-01-05", effective_to: "2027-02-01" }), "Jan 5, 2027 – Feb 1, 2027");

// Outside these two the CRM does not look at the chosen dates
assert.deepEqual(periodOf(dates, "2026-12-30", ""), { effective_from: "2027-01-05", effective_to: "2027-01-20" });
assert.deepEqual(periodOf(pattern("weekly", ["Sunday"]), "2026-12-30", ""), { effective_from: "2026-12-30", effective_to: null });

assert.equal(isPatternComplete(pattern("weekly", ["Sunday"])), true);
assert.equal(isPatternComplete(pattern("weekly")), false);
assert.equal(isPatternComplete(pattern("monthly", ["Sunday"])), false);
assert.equal(isPatternComplete(pattern("monthly", ["Sunday"], [2])), true);
assert.equal(isPatternComplete(pattern("specific_dates", ["Sunday"])), false);
assert.equal(isPatternComplete(dates), true);
console.log("day off checks passed");
