// Run: node scripts/check-employees.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { readFilters, toCrmFilters } = await import("../app/(shell)/employees/list/employees.ts");
const { findEmployees, readChange } = await import("../app/(shell)/employees/branch/branch-employees.ts");
const { formProblems, getChanges, missingTypes, newEmployee, readValues, withRequired } =
  await import("../app/(shell)/employees/list/employee-form.ts");

const read = (address) => readFilters(new URLSearchParams(address));
const usual = {
  filters: { search: "", branch: "", department: "", status: "active", sort: "full_name asc" },
  page: 1,
  perPage: 10,
};

assert.deepEqual(read(""), usual);
assert.deepEqual(read("branch=x&department=-1&status=gone&sort=password+asc&page=0&rows=5000"), usual);
for (const page of ["-2", "1.5", "abc", "1e9", ""]) assert.equal(read(`page=${page}`).page, 1, page);

const chosen = read("search=Sok+Dara&branch=3&department=7&status=inactive&sort=branch+asc&page=2&rows=50");
assert.deepEqual([chosen.page, chosen.perPage], [2, 50]);
assert.deepEqual(toCrmFilters(chosen.filters), {
  search: "Sok Dara",
  branch_id: "3",
  department_id: "7",
  is_active: "0",
  sort_by: "branch",
  sort_direction: "asc",
});
assert.equal(toCrmFilters(read("").filters).is_active, "1");
assert.equal(toCrmFilters(read("status=all").filters).is_active, undefined);

// Branch Employees: only the known switches are sent, and only as yes or no
assert.deepEqual(readChange({ is_technician: false, is_top_management: true, is_active: "1", ulid: "x" }), { is_technician: false });
const team = [
  { full_name: "Sok Dara", employee_id: "S1", designation: "Installer", is_technician: true, is_qc_person: false },
  { full_name: "Chan Bopha", employee_id: "S20", designation: "Cashier", is_technician: false, is_qc_person: true },
];
const names = (...args) => findEmployees(team, ...args).map(({ employee_id }) => employee_id);
assert.deepEqual(names("", ""), ["S1", "S20"]);
assert.deepEqual(names(" INSTALL ", ""), ["S1"]);
assert.deepEqual(names("s20", ""), ["S20"]);
assert.deepEqual(names("", "is_qc_person"), ["S20"]);
assert.deepEqual(names("dara", "is_qc_person"), []);

// The form
const before = readValues({
  full_name: "Sok Dara", employee_id: "S1", email: "s1@x.com", phone: null, base_salary: "500.00",
  branch_id: 3, department_id: 7, designation_id: 9, employment_type: "full_time", is_active: 1,
  auth_token: "secret", device_id: "secret",
});
assert.ok(!JSON.stringify(before).includes("secret"));
assert.deepEqual([before.phone, before.base_salary, before.line_manager_id, before.is_active, before.is_technician], ["", "500.00", null, true, false]);

assert.deepEqual(getChanges(before, before), {});
const after = { ...before, phone: "012", line_manager_id: 5, is_active: false };
assert.deepEqual(getChanges(after, before), { phone: "012", line_manager_id: 5, is_active: false });
// A field that was emptied is sent, a password that was not typed is not
assert.deepEqual(getChanges({ ...before, base_salary: "" }, before), { base_salary: "" });
assert.deepEqual(withRequired({ phone: "012" }, before), { phone: "012", full_name: "Sok Dara", employee_id: "S1", email: "s1@x.com" });

const types = [{ id: 1, name: "ID card", is_required: true }, { id: 2, name: "Other", is_required: false }];
const missing = missingTypes(types, [{ type_id: 2 }, { type_id: null }]);
assert.deepEqual(missing.map(({ id }) => id), [1]);
assert.deepEqual(missingTypes(types, [{ type_id: 1 }]), []);

const fine = { isNew: false, missing: [], mustHaveDocuments: true, files: [] };
const wrong = (change, more) => Object.keys(formProblems({ ...before, ...change }, { ...fine, ...more }));
assert.deepEqual(wrong(), []);
assert.deepEqual(Object.keys(formProblems(newEmployee(), { ...fine, isNew: true })), [
  "full_name", "employee_id", "branch_id", "department_id", "designation_id", "email", "password",
]);
assert.deepEqual(wrong({ full_name: "  ", department_id: null }), ["full_name", "department_id"]);
assert.deepEqual(wrong({ email: "dara" }), ["email"]);
// The password of someone who has one may stay empty, but a new one can't be short
assert.deepEqual(wrong({ password: "12345" }), ["password"]);
assert.deepEqual(wrong({ password: "123456" }), []);
for (const amount of ["", "450", "450.5", " 450.50 "]) assert.deepEqual(wrong({ base_salary: amount }), [], amount);
for (const amount of ["-1", "1,500", "1e3", "4.505", "abc"]) assert.deepEqual(wrong({ base_salary: amount }), ["base_salary"], amount);
assert.match(formProblems(before, { ...fine, missing }).documents, /ID card/);
assert.deepEqual(wrong({}, { missing, mustHaveDocuments: false }), []);
assert.match(formProblems(before, { ...fine, files: [{ size: 6e6 }, { size: 6e6 }] }).documents, /10 MB/);

console.log("Employees OK");
