// Run: node scripts/check-shifts.mjs
import assert from "node:assert/strict";
import { dayProblem, formatHours, fromCrmShift, newHours, toCrmShift } from "../app/(shell)/settings/working-shifts/shifts.ts";

const day = (part) => ({ kind: "continuous", start: "08:00", end: "17:00", has_break: false, break_start: "", break_end: "", ...part });
const split = { kind: "split", has_break: true, break_start: "12:00", break_end: "13:00" };

assert.equal(dayProblem(day({})), null);
assert.equal(dayProblem(day({ kind: "off", start: "" })), null);
assert.equal(dayProblem(day(split)), null);
assert.match(dayProblem(day({ end: "" })), /start and the end/);
assert.match(dayProblem(day({ start: "20:00", end: "05:00" })), /same day/);
assert.match(dayProblem(day({ kind: "split" })), /Fill in the break/);
assert.match(dayProblem(day({ ...split, break_start: "08:00" })), /inside/);
assert.match(dayProblem(day({ ...split, break_end: "17:00" })), /inside/);
assert.match(dayProblem(day({ ...split, break_start: "14:00" })), /end after/);

assert.deepEqual(formatHours(newHours), ["Mon – Fri 08:00 – 17:00"]);
assert.deepEqual(formatHours({ ...newHours, wednesday: day({ start: "09:00" }), sunday: day({ end: "12:00" }) }), [
  "Mon – Tue 08:00 – 17:00",
  "Wed 09:00 – 17:00",
  "Thu – Fri 08:00 – 17:00",
  "Sun 08:00 – 12:00",
]);

// What is saved comes back the same, also when one day differs from the rest
const mixed = { ...newHours, friday: day(split), saturday: day({ has_break: true, break_start: "10:00", break_end: "10:30" }) };
const saved = toCrmShift(mixed);
assert.equal(saved.shift_type, "split");
assert.equal(saved.working_days.monday.day_shift_type, "continuous");
assert.deepEqual(saved.working_days.friday, { is_working: true, start_time: "08:00", end_time: "17:00", has_break: true, break_start: "12:00", break_end: "13:00", day_shift_type: "split" });
assert.deepEqual(saved.working_days.sunday, { is_working: false, start_time: null, end_time: null, has_break: false, break_start: null, break_end: null, day_shift_type: null });
assert.deepEqual(fromCrmShift(saved), mixed);

// An older shift: no type per day, and seconds in the times
const old = fromCrmShift({ shift_type: "split", working_days: { monday: { is_working: true, start_time: "08:00:00", end_time: "17:00:00", has_break: true, break_start: "12:00:00", break_end: "13:00:00", day_shift_type: "" } } });
assert.deepEqual(old.monday, day(split));
assert.equal(old.tuesday.kind, "off");
assert.equal(fromCrmShift({ working_days: null }).monday.kind, "off");
console.log("shift checks passed");
