// Run: node scripts/check-organization.mjs
import assert from "node:assert/strict";
import { formatLocation, parseLocation } from "../app/(shell)/organization/organization.ts";
import { listNames } from "../lib/list-names.ts";

const phnomPenh = { lat: 11.5564, lng: 104.9282 };
for (const text of ["11.5564, 104.9282", "(11.5564, 104.9282)", " 11.5564,104.9282 ", "11.5564 104.9282"])
  assert.deepEqual(parseLocation(text), phnomPenh);
assert.deepEqual(parseLocation("-6.2, -106"), { lat: -6.2, lng: -106 });
// Swapped, cut off, or not numbers: a wrong place stops everyone at the branch from clocking in
for (const text of ["104.9282, 11.5564", "91, 10", "10, 181", "11.5564", "11.5564,", "Phnom Penh", "", "11,5564, 104,9282"])
  assert.equal(parseLocation(text), null, text);

assert.equal(formatLocation(11.5564, 104.9282), "11.5564, 104.9282");
assert.equal(formatLocation(0, 0), "0, 0");
assert.equal(formatLocation(null, 104.9282), "");

const links = (...names) => names.map((name, id) => ({ id, name }));
assert.equal(listNames([]), "—");
assert.equal(listNames(links("A", "B", "C")), "A, B, C");
assert.equal(listNames(links("A", "B", "C", "D")), "A, B and 2 more");
console.log("organization checks passed");
