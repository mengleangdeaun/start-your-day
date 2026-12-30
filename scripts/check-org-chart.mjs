// Run: node scripts/check-org-chart.mjs
import assert from "node:assert/strict";
import { buildChart, findInChart } from "../app/(shell)/employees/org-chart/org-chart.ts";

const person = (id, full_name, manager_ids = [], extra = {}) => ({
  id, full_name, manager_ids, employee_id: `SC-${id}`, designation: "", branch: "", is_top_management: false, ...extra,
});
const names = (people) => people.map(({ full_name }) => full_name).join();

const chart = buildChart([
  person(1, "Boss"),
  person(2, "Lead", [1]),
  person(3, "Worker", [2, 1], { branch: "Siem Reap" }),
  person(4, "Left behind", [99]), // the manager is no longer active
  person(5, "Owner", [], { is_top_management: true }),
  person(6, "Own boss", [6]),
]);
assert.equal(names(chart.top), "Boss,Owner");
assert.equal(names(chart.alone), "Left behind,Own boss");
assert.equal(names(chart.teams.get(1)), "Lead,Worker"); // also in the team of an extra manager
assert.equal(names(chart.teams.get(2)), "Worker");

assert.equal(findInChart(chart, " "), null);
assert.deepEqual([...findInChart(chart, "siem")].sort(), [1, 2, 3]);
assert.deepEqual([...findInChart(chart, "SC-5")], [5]);
assert.equal(findInChart(chart, "nobody").size, 0);

// One chosen person: everyone above, and the team below, but not the team's team
assert.deepEqual([...findInChart(chart, "", 2)].sort(), [1, 2, 3]);
assert.deepEqual([...findInChart(chart, "", 5)], [5]);
assert.deepEqual([...findInChart(buildChart([person(1, "A"), person(2, "B", [1]), person(3, "C", [2])]), "", 1)].sort(), [1, 2]);
assert.equal(findInChart(chart, "worker", 1).size, 0); // the search counts as well

// People who manage each other still show, and nothing runs forever
const loop = buildChart([person(1, "A", [2]), person(2, "B", [1]), person(3, "C", [2])]);
assert.equal(names(loop.top), "A");
assert.deepEqual([...findInChart(loop, "C")].sort(), [1, 2, 3]);

console.log("org chart checks passed");
