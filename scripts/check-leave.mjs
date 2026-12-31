// Run: node scripts/check-leave.mjs
import assert from "node:assert/strict";
import {
  approverOf,
  countAssigned,
  daysLeft,
  formatDays,
  formatDuration,
  formatLeaveDates,
  leaveYear,
} from "../app/(shell)/leave/leave.ts";
import { parseCsv } from "../lib/parse-csv.ts";

const dates = (start_date, end_date = start_date) => ({ start_date, end_date });

assert.equal(formatLeaveDates(dates("2026-12-29")), "Dec 29, 2026");
assert.equal(formatLeaveDates(dates("2026-12-30", "2027-01-02")), "Dec 30, 2026 – Jan 2, 2027");

assert.equal(formatDays("1.00"), "1 day");
assert.equal(formatDays("18.00"), "18 days");
assert.equal(formatDays(0.5), "0.5 days");

assert.equal(daysLeft(18, 5.55), 12.45);
assert.equal(daysLeft(0.3, 0.1), 0.2);
assert.equal(daysLeft(1, 2), -1);

const duration = (total_days, duration_type, start_time, end_time) =>
  formatDuration({ total_days, duration_type, start_time, end_time });
assert.equal(duration(1, "full_day"), "1 day");
assert.equal(duration(0.5, "second_half"), "0.5 days · Second half");
assert.equal(duration(0.25, "custom_time", "09:00:00", "11:00:00"), "0.25 days · 09:00 – 11:00");
assert.equal(duration(1, "custom_time", null, null), "1 day");

assert.equal(leaveYear(dates("2026-12-30", "2027-01-02")), 2026);
assert.equal(leaveYear(dates("2027-01-05")), 2027);

// Who approves: the chosen person, or else the manager
const dara = { id: 1, full_name: "Dara" };
const bopha = { id: 2, full_name: "Bopha" };
assert.deepEqual(approverOf({ approver: dara, manager: bopha }), { name: "Dara", note: "" });
assert.deepEqual(approverOf({ approver: bopha, manager: bopha }), { name: "Bopha", note: "Manager" });
assert.deepEqual(approverOf({ approver: null, manager: bopha }), { name: "Bopha", note: "Manager" });
assert.deepEqual(approverOf({ approver: null, manager: null }), { name: "HR only", note: "No manager" });

// The CRM only skips people who have the same policy, and only while it is active
const assigned = (employeeId, policyId, is_active) => ({ is_active, employee: { id: employeeId }, policy: { id: policyId } });
const assignments = [assigned(1, 1, true), assigned(2, 1, false), assigned(3, 5, true)];
assert.equal(countAssigned(assignments, 1, [1, 2, 3, 4]), 1);
assert.equal(countAssigned(assignments, 5, [3]), 1);
assert.equal(countAssigned(assignments, 1, []), 0);

const row = (employee_id, name, balance) => ({ employee_id, name, balance });
assert.deepEqual(
  parseCsv('\uFEFFemployee_id,name,balance\r\nS001,"Dara, Sok",18\r\nS002,ចាន់ សុភា,\r\n,,\r\n'),
  [row("S001", "Dara, Sok", "18"), row("S002", "ចាន់ សុភា", "")]
);
assert.deepEqual(parseCsv("employee_id,name,balance\n"), []);
assert.deepEqual(parseCsv(""), []);
console.log("leave checks passed");
