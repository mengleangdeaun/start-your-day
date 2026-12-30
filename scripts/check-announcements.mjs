// Run: node scripts/check-announcements.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const {
  alertsOnSave, canUseTelegram, describeAudience, filesProblem, initialValues, isBranchLimited, statusOf, toPayload, valuesProblem,
} = await import("../app/(shell)/announcements/announcements.ts");

// 10:00 in Cambodia on 29 December
const now = new Date("2026-12-29T03:00:00Z");
const live = {
  id: 1, title: "Party", type: "info", status: "published", is_published: true, targeting_type: "all", target_ids: null,
  published_at: "2026-12-28T02:00:00.000000Z", start_date: null, end_date: null, notifications_sent_at: "2026-12-28T02:00:05.000000Z",
  send_notification: true, send_telegram: false, pwa_title: null, pwa_display_type: "standard", featured_image_url: null, attachments_with_urls: [],
};
const with_ = (change) => ({ ...live, ...change });
const midnight = "2026-12-28T17:00:00.000000Z"; // 29 December in Cambodia

assert.equal(statusOf(live, now), "live");
assert.equal(statusOf(with_({ is_published: false }), now), "hidden");
assert.equal(statusOf(with_({ status: "draft" }), now), "draft");
assert.equal(statusOf(with_({ published_at: "2026-12-29T03:01:00Z" }), now), "scheduled");
assert.equal(statusOf(with_({ start_date: "2026-12-30T17:00:00Z" }), now), "scheduled");
assert.equal(statusOf(with_({ end_date: midnight }), now), "live", "the last day still counts");
assert.equal(statusOf(with_({ end_date: midnight }), new Date("2026-12-29T17:00:00Z")), "ended");
assert.equal(statusOf(with_({ status: "expired" }), now), "ended");
assert.equal(describeAudience(with_({ targeting_type: "branch", target_ids: [3] })), "1 branch");
assert.equal(describeAudience(live), "Everyone");

const fresh = { ...initialValues(undefined, false, now), title: " Party " };
assert.equal(fresh.audience, "all");
assert.equal(fresh.telegram, false);
assert.equal(initialValues(undefined, true, now).audience, "branch");
const check = (change, options = {}) => valuesProblem({ ...fresh, ...change }, { hasPhoto: false, asDraft: false, now, ...options });
assert.equal(check({}), undefined);
assert.equal(check({ title: " " }, { asDraft: true }), "Write a title.");
assert.equal(check({ audience: "branch" }), "Choose who gets it.");
assert.equal(check({ audience: "branch" }, { asDraft: true }), undefined);
assert.match(check({ place: "home_image_section" }), /main photo/);
assert.equal(check({ place: "home_image_section" }, { hasPhoto: true }), undefined);
assert.match(check({ when: "later" }), /day to publish/);
assert.match(check({ when: "later", day: "2026-12-29", time: "10:00" }), /still to come/);
assert.equal(check({ when: "later", day: "2026-12-29", time: "10:05" }), undefined);
assert.match(check({ when: "later", day: "2026-12-30", time: "22:00" }), /6:00 AM/);
assert.equal(check({ when: "later", day: "2026-12-30", time: "22:00", alert: false }), undefined);
assert.equal(check({ lastDay: "2026-12-29" }), undefined);
assert.match(check({ lastDay: "2026-12-28" }), /past/);
assert.match(check({ when: "later", day: "2026-12-31", lastDay: "2026-12-30" }), /before the day/);
const ended = with_({ status: "expired", end_date: "2026-12-20T16:59:59.000000Z" });
assert.equal(valuesProblem(initialValues(ended, false, now), { record: ended, hasPhoto: false, asDraft: false, now }), undefined);

// A new one is a draft first, until someone has seen how many people get it
const draft = toPayload({ ...fresh, lastDay: "2026-12-31" }, { asDraft: true, now });
assert.equal(draft.status, "draft");
assert.equal("is_published" in draft, false);
assert.equal(draft.title, "Party");
assert.equal(draft.end_date, "2026-12-31 23:59:59");
assert.equal(draft.published_at, null);
assert.equal(toPayload({ ...fresh, when: "later", day: "2026-12-30", time: "08:00" }, { asDraft: true, now }).published_at, "2026-12-30 08:00:00");

// Telegram never goes out for chosen employees, or without the alert
assert.equal(canUseTelegram({ alert: true, audience: "all" }), true);
assert.equal(toPayload({ ...fresh, telegram: true }, { asDraft: true, now }).send_telegram, true);
assert.equal(toPayload({ ...fresh, telegram: true, alert: false }, { asDraft: true, now }).send_telegram, false);
assert.equal(toPayload({ ...fresh, telegram: true, audience: "employee", targets: ["4"] }, { asDraft: true, now }).send_telegram, false);

// Saving a live one again keeps what it doesn't show
const saved = toPayload(initialValues(live, false, now), { record: live, asDraft: false, now });
for (const key of ["published_at", "start_date", "status", "is_published", "send_notification", "send_telegram", "pwa_display_type"]) {
  assert.equal(key in saved, false, key);
}
assert.equal(toPayload({ ...initialValues(ended, false, now), lastDay: "2026-12-31" }, { record: ended, asDraft: false, now }).status, "published");
assert.equal("status" in toPayload(initialValues(ended, false, now), { record: ended, asDraft: false, now }), false);

const scheduled = with_({ published_at: "2026-12-30T01:00:00Z", notifications_sent_at: null });
const soon = initialValues(scheduled, false, now);
assert.deepEqual([soon.when, soon.day, soon.time], ["later", "2026-12-30", "08:00"]);
assert.equal(alertsOnSave(soon, scheduled, now), false);
assert.equal(alertsOnSave({ ...soon, when: "now" }, scheduled, now), true);
assert.equal(toPayload({ ...soon, when: "now" }, { record: scheduled, asDraft: false, now }).published_at, "2026-12-29 10:00:00");
assert.equal(alertsOnSave(initialValues(live, false, now), live, now), false, "the CRM sends it once");
const silent = with_({ notifications_sent_at: null, send_notification: false });
assert.equal(alertsOnSave(initialValues(silent, false, now), silent, now), false);
assert.equal(alertsOnSave({ ...initialValues(silent, false, now), alert: true }, silent, now), true);
assert.equal(alertsOnSave({ ...initialValues(silent, false, now), alert: true }, { ...silent, is_published: false }, now), false);

assert.match(filesProblem([], 6), /up to 5/);
assert.match(filesProblem([{ size: 6e6 }, { size: 6e6 }], 2), /10 MB together/);
assert.equal(filesProblem([{ size: 5e6 }], 5), undefined);

const user = (data_scope_level, slug = "hr") => ({ data_scope_level, roles: [{ slug }] });
assert.equal(isBranchLimited(user("branch")), true);
assert.equal(isBranchLimited(user(undefined)), true);
assert.equal(isBranchLimited(user("global")), false);
assert.equal(isBranchLimited(user("own_only", "super-admin")), false);

console.log("Announcements: all checks passed");
