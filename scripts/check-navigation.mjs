// Run: node scripts/check-navigation.mjs
import assert from "node:assert/strict";
import { globSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { dashboardLink, isCurrent, navGroups } = await import("../components/layout/navigation.ts");

// "(shell)/records/[type]/page.tsx" answers /records/anything
const routes = globSync("**/page.tsx", { cwd: new URL("../app", import.meta.url) }).map((file) => {
  const parts = file.split(/[\\/]/).slice(0, -1).filter((part) => !part.startsWith("("));
  return new RegExp(`^/${parts.map((part) => (part.startsWith("[") ? "[^/]+" : part)).join("/")}$`);
});

const urls = [dashboardLink, ...navGroups.flatMap((group) => group.items)].map((item) => item.url);
for (const url of urls) assert.ok(routes.some((route) => route.test(url)), `${url} has no page`);
assert.equal(new Set(urls).size, urls.length, "a page is in the menu twice");

const currentAt = (pathname) => urls.filter((url) => isCurrent(url, pathname));
for (const url of urls) assert.deepEqual(currentAt(url), [url]);
assert.deepEqual(currentAt("/talent/quizzes/01ABC"), ["/talent/quizzes"]);
assert.deepEqual(currentAt("/announcements/5/edit"), ["/announcements"]);
assert.deepEqual(currentAt("/"), []);
assert.deepEqual(currentAt(null), []);

console.log(`Navigation OK: ${urls.length} links`);
