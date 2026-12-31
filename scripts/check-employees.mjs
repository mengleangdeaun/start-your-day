// Run: node scripts/check-employees.mjs
import assert from "node:assert/strict";

const { readFilters, toCrmFilters } = await import("../app/(shell)/employees/list/employees.ts");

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

console.log("Employees OK");
