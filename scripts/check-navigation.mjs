// Run: node scripts/check-navigation.mjs
import assert from "node:assert/strict";
import { globSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { isCurrent, navGroups, searchMenu, topLinks } = await import("../components/layout/navigation.ts");

// "(shell)/records/[type]/page.tsx" answers /records/anything
const routes = globSync("**/page.tsx", { cwd: new URL("../app", import.meta.url) }).map((file) => {
  const parts = file.split(/[\\/]/).slice(0, -1).filter((part) => !part.startsWith("("));
  return new RegExp(`^/${parts.map((part) => (part.startsWith("[") ? "[^/]+" : part)).join("/")}$`);
});

const urls = [...topLinks, ...navGroups.flatMap((group) => group.items)].map((item) => item.url);
for (const url of urls) assert.ok(routes.some((route) => route.test(url)), `${url} has no page`);
assert.equal(new Set(urls).size, urls.length, "a page is in the menu twice");

const currentAt = (pathname) => urls.filter((url) => isCurrent(url, pathname));
for (const url of urls) assert.deepEqual(currentAt(url), [url]);
assert.deepEqual(currentAt("/talent/quizzes/01ABC"), ["/talent/quizzes"]);
assert.deepEqual(currentAt("/announcements/5/edit"), ["/announcements"]);
assert.deepEqual(currentAt("/reports/attendance/11"), ["/reports/attendance"]);
assert.deepEqual(currentAt("/"), ["/"]);
// Without this right the Dashboard can't load its numbers
assert.deepEqual(topLinks.find(({ url }) => url === "/dashboard").permission, ["view_hr_dashboard"]);
assert.deepEqual(currentAt(null), []);

// Menu search: words in any order, of the group, the page or its keywords
const find = (search) => searchMenu(search).map(({ url }) => url);
assert.equal(find("leave request")[0], "/leave/requests");
assert.equal(find("  REQUEST leave ")[0], "/leave/requests");
assert.deepEqual(find("telegram"), ["/settings/employee-setup"]);
assert.deepEqual(find("home"), ["/"]);
assert.deepEqual(find("action overview"), ["/reports/attendance"]);
assert.deepEqual(find("hours worked"), ["/reports/attendance"]);
assert.equal(find("salary")[0], "/records/salary-movements");
assert.equal(find("leave policy")[0], "/leave/policies");
// The page with the word in its name comes before others of the same group
assert.equal(find("training")[0], "/training/resource");
assert.equal(find("time & attendance").length, 2);
assert.deepEqual(find("eave"), []);
assert.deepEqual(find("xyz"), []);
for (const { title, url } of navGroups.flatMap((group) => group.items)) assert.ok(find(title).includes(url), title);

console.log(`Navigation OK: ${urls.length} links`);
