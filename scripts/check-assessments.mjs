// Run: node scripts/check-assessments.mjs
import assert from "node:assert/strict";
import { checkPoints } from "../app/(shell)/talent/assessments/grading.ts";
import { sendsTo } from "../app/(shell)/talent/assessments/scheduled.ts";

const check = (typed, saved, result) => assert.equal(checkPoints(typed, saved, 5), result, `${typed} / ${saved}`);

for (const typed of ["0", "0.5", ".5", "2.25", " 3 ", "5", "5.00"]) check(typed, null, "changed");
for (const typed of ["-1", "5.01", "6", "1.125", "1,5", "1e0", "abc"]) check(typed, null, "wrong");
check(undefined, null, "unchanged");
check("", null, "unchanged");
check("", 3, "wrong"); // saved points can't be taken back
check("3.0", 3, "unchanged");
check("0", 0, "unchanged");
check("4", 3, "changed");

const to = (assign_type, group, employees_count = 0) => sendsTo({ assign_type, group, employees_count });
assert.deepEqual(to("individual", "", 1), { name: "1 employee", kind: "" });
assert.deepEqual(to("individual", "", 3), { name: "3 employees", kind: "" });
assert.deepEqual(to("branch", "Main"), { name: "Main", kind: "Branch" });
assert.deepEqual(to("department", ""), { name: "—", kind: "Department" }); // deleted since
console.log("assessments: ok");
