// Run: node scripts/check-home.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { MAX_SHORTCUTS, greeting, readShortcuts, shortcutCookie, shortcuts, waitingNote } = await import("../app/(shell)/quick-menu.ts");
const { safePath } = await import("../lib/safe-path.ts");
const { userCan } = await import("../lib/user-can.ts");

const all = () => true;
const only = (...rights) => (permission) => userCan({ roles: [], permissions: rights }, permission);

// The start set: daily work first, then what else someone may open
assert.deepEqual(readShortcuts(undefined, all), [
  "/employees/list", "/attendance", "/leave/requests", "/talent/candidates", "/announcements", "/employees/list/new",
]);
assert.deepEqual(readShortcuts(undefined, only("view_employees")), ["/employees/list", "/employees/branch", "/employees/notices", "/employees/org-chart"]);
assert.deepEqual(readShortcuts(undefined, only("manage_branches")), ["/organization/branches", "/organization/business-units"]);
assert.deepEqual(readShortcuts(undefined, only()), []);
assert.deepEqual(readShortcuts(undefined, only("view_staff_orientation")), []);

// What was chosen keeps its order, without pages that are unknown, double or no longer allowed
assert.deepEqual(readShortcuts("/leave/holidays,/attendance", all), ["/leave/holidays", "/attendance"]);
assert.deepEqual(readShortcuts("/employees/org-chart,/attendance,//evil.com,/employees/org-chart", only("view_employees")), ["/employees/org-chart"]);
assert.equal(readShortcuts([...shortcuts.keys()].join(","), all).length, MAX_SHORTCUTS);
for (const broken of ["", "%%%", "constructor", "/attendance"]) {
  assert.equal(readShortcuts(broken, only("view_employees"))[0], "/employees/list", broken);
}
assert.notEqual(shortcutCookie(1), shortcutCookie(2));

assert.deepEqual([0, 1, 3].map((total) => waitingNote(total, "Sok Dara")), ["Nobody is waiting", "Sok Dara", "Sok Dara and 2 more"]);

assert.deepEqual([0, 11, 12, 17, 18, 23].map(greeting), [
  "Good morning", "Good morning", "Good afternoon", "Good afternoon", "Good evening", "Good evening",
]);

// After signing in, only pages of this site
assert.equal(safePath("/employees/list?status=inactive"), "/employees/list?status=inactive");
for (const from of [null, "", "//evil.com", "/\\evil.com", "/.//evil.com", "/\t/evil.com", "https://evil.com", "javascript:alert(1)", "/login?from=/login", "/api/auth/logout"]) {
  assert.equal(safePath(from), "/", from);
}
assert.equal(safePath("/loginx"), "/loginx");

assert.ok(userCan({ roles: [{ slug: "super-admin" }], permissions: [] }, "anything"));
assert.ok(!userCan(null, "anything"));

console.log("Home OK");
