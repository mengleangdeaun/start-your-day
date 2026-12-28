// Run: node scripts/check-careers.mjs
import assert from "node:assert/strict";
import { cleanHtml } from "../lib/clean-html.ts";
import { jpegToPdf } from "../lib/photo-to-pdf.ts";
import { cambodiaDay, isPastDay } from "../lib/today.ts";

assert.equal(cleanHtml(null), "");
for (const empty of ["<p></p>", "<p><br></p>", "<ul>\n<li>&nbsp;</li></ul>"]) assert.equal(cleanHtml(empty), "");
assert.equal(cleanHtml("<p>Sales&nbsp;team\u00a0lead</p>"), "<p>Sales team lead</p>");
assert.equal(cleanHtml('<p style="color:#000">a</p><script>alert(1)</script>'), "<p>a</p>");
assert.equal(cleanHtml('<img src="x.png" onerror="alert(1)" />'), '<img src="x.png" />');
assert.equal(cleanHtml('<a href="javascript:alert(1)">a</a>'), "<a>a</a>");
assert.equal(cleanHtml('<iframe src="https://example.com"></iframe>'), "");

// The CRM sends 31 January as 17:00 UTC the day before
assert.equal(cambodiaDay(new Date("2027-01-30T17:00:00.000000Z")), "2027-01-31");
const now = Date.now();
assert.equal(isPastDay(null), false);
assert.equal(isPastDay(new Date(now).toISOString()), false);
assert.equal(isPastDay(new Date(now - 864e5).toISOString()), true);
assert.equal(isPastDay(new Date(now + 864e5).toISOString()), false);
// Every object must be where the PDF's own index says it is
const pdf = Buffer.from(await jpegToPdf(new Uint8Array([255, 216, 0, 200, 255, 217]), 1000, 2000).arrayBuffer());
const text = pdf.toString("latin1");
const start = Number(/startxref\n(\d+)/.exec(text)[1]);
assert.equal(text.slice(start, start + 4), "xref");
const offsets = [...text.slice(start).matchAll(/^(\d{10}) 00000 n/gm)].map((match) => Number(match[1]));
assert.equal(offsets.length, 5);
offsets.forEach((offset, index) => assert.ok(text.startsWith(`${index + 1} 0 obj\n`, offset)));
assert.match(text, /MediaBox \[0 0 421\.00 842\.00\]/);
console.log("careers: ok");
