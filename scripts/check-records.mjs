// Run: node scripts/check-records.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context),
});
const { fileUrl, formatChange, getRecordType, initialValues, isComplete, isRecordSlug, toPayload } =
  await import("../app/(shell)/records/records.ts");
const { fileKind, fileProblem, fitInside, formatFileSize, isPhoto } = await import("../lib/files.ts");

assert.ok(isRecordSlug("salary-movements"));
for (const slug of ["employees", "constructor", "../users", ""]) assert.ok(!isRecordSlug(slug), slug);

const from = { today: "2026-12-29", user: "HR Tester" };
const promotions = getRecordType("promotions");
const salary = getRecordType("salary-movements");
const resignations = getRecordType("resignations");
const warnings = getRecordType("warnings");

// The CRM sends a day as midnight in Cambodia, written in UTC
const movement = { id: 1, employee_id: 1, status: "approved", is_applied: false, new_salary: "550.00", effective_date: "2026-12-30T17:00:00.000000Z" };
assert.equal(initialValues(salary, movement, from).effective_date, "2026-12-31");
assert.equal(initialValues(salary, movement, from).new_salary, "550");
assert.equal(salary.followUp.isDue(movement, "2026-12-30"), false);
assert.equal(salary.followUp.isDue(movement, "2026-12-31"), true);
assert.equal(salary.followUp.isDue({ ...movement, is_applied: true }, "2026-12-31"), false);
assert.equal(salary.followUp.isDue({ ...movement, status: "pending" }, "2026-12-31"), false);

// Required fields, and fields that are hidden
const plan = { ...initialValues(warnings, null, from), subject: "Late", warning_type: "Verbal", has_improvement_plan: true, ip_goal: "On time" };
assert.equal(plan.warning_by, "HR Tester");
assert.ok(isComplete(warnings, plan));
assert.ok(!isComplete(warnings, { ...plan, subject: "  " }));
assert.equal(toPayload(warnings, plan, null).ip_goal, "On time");
assert.equal(toPayload(warnings, { ...plan, has_improvement_plan: false }, null).ip_goal, null);
assert.ok(!("document" in toPayload(warnings, plan, null)));

const leaving = { ...initialValues(resignations, null, from), last_working_day: "2026-12-28" };
assert.match(resignations.problem(leaving, null), /can't be before/);
assert.equal(resignations.problem({ ...leaving, last_working_day: "2026-12-29" }, null), undefined);

// A promotion keeps its document, and needs a salary in the CRM to change one
const promotion = { id: 1, employee_id: 1, document: "http://crm.test/storage/a.pdf", new_salary: null };
const values = { ...initialValues(promotions, promotion, from), previous_designation_id: "1", new_designation_id: "2" };
assert.equal(toPayload(promotions, values, promotion).document, promotion.document);
assert.equal(toPayload(promotions, values, promotion).new_salary, null);
assert.equal(toPayload(promotions, values, promotion).new_designation_id, 2);
const job = { designation_id: 1, base_salary: null };
assert.equal(promotions.problem(values, null, job), undefined);
assert.match(promotions.problem({ ...values, new_salary: "600" }, null, job), /no salary in the CRM/);

assert.equal(formatChange("500.00", "550.00"), "+$50.00");
assert.equal(formatChange("500.00", "450.00"), "-$50.00");

const document = promotions.fields.find(({ type }) => type === "file");
const photo = getRecordType("awards").fields.find(({ name }) => name === "photo");
assert.equal(fileProblem({ type: "application/pdf", size: 1000 }, document.accept), undefined);
assert.match(fileProblem({ type: "application/pdf", size: 1000 }, photo.accept), /^Choose an image/);
assert.match(fileProblem({ type: "text/html", size: 1000 }, document.accept), /^Choose a PDF/);
assert.match(fileProblem({ type: "application/pdf", size: 6 * 1024 * 1024 }, document.accept), /larger than 5 MB/);
assert.match(fileProblem({ type: "application/pdf", size: 0 }, document.accept), /empty/);
assert.ok(fileProblem({ type: "", size: 1000 }, ""));

assert.deepEqual(fitInside(4032, 3024), { width: 2200, height: 1650 });
assert.deepEqual(fitInside(800, 600), { width: 800, height: 600 });
assert.deepEqual(fitInside(9000, 1), { width: 2200, height: 1 });
assert.equal(fileKind({ url: "https://files.test/a.JPG?v=1" }), "photo");
assert.equal(fileKind({ url: "https://files.test/a.pdf#page=2" }), "pdf");
assert.equal(fileKind({ url: "https://files.test/a.docx" }), "other");
assert.equal(fileKind({ url: "https://files.test/x?name=a.pdf" }), "other");
assert.equal(fileKind({ url: "blob:https://site.test/1", type: "application/pdf" }), "pdf");
assert.ok(isPhoto({ name: "IMG_1.HEIC", type: "" }));
assert.ok(!isPhoto({ name: "logo.svg", type: "image/svg+xml" }));
assert.equal(formatFileSize(10), "1 KB");
assert.equal(formatFileSize(1023 * 1024), "1 MB");

const crm = new URL(process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api").origin;
assert.equal(fileUrl("/storage/a.pdf"), `${crm}/storage/a.pdf`);
assert.equal(fileUrl("/media/preview?path=awards%2Fcertificates%2Fmy+file.pdf"), `${crm}/storage/awards/certificates/my%20file.pdf`);
assert.equal(fileUrl("/media/preview?path=storage/a.pdf"), `${crm}/storage/a.pdf`);
assert.equal(fileUrl("awards/a.pdf"), `${crm}/storage/awards/a.pdf`);
assert.equal(fileUrl("https://files.test/a.pdf"), "https://files.test/a.pdf");
assert.equal(fileUrl("javascript:alert(1)"), undefined);
assert.equal(fileUrl(null), undefined);

console.log("record checks passed");
