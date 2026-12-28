// Run: node scripts/check-quill-html.mjs
import assert from "node:assert/strict";
import { fromQuillHtml } from "../lib/quill-html.ts";

const li = (kind, text, indent) =>
  `<li data-list="${kind}"${indent ? ` class="ql-indent-${indent}"` : ""}><span class="ql-ui" contenteditable="false"></span>${text}</li>`;
const read = (html) => fromQuillHtml(html).replaceAll('<span class="ql-ui" contenteditable="false"></span>', "");

assert.equal(read(`<p>Hi</p><ol>${li("bullet", "a")}${li("bullet", "b")}</ol>`), "<p>Hi</p><ul><li>a</li><li>b</li></ul>");
assert.equal(read(`<ol>${li("ordered", "a")}</ol>`), "<ol><li>a</li></ol>");
assert.equal(read(`<ol>${li("bullet", "a")}${li("ordered", "b")}</ol>`), "<ul><li>a</li></ul><ol><li>b</li></ol>");
assert.equal(
  read(`<ol>${li("bullet", "a")}${li("ordered", "b", 1)}${li("bullet", "c")}</ol>`),
  "<ul><li>a<ol><li>b</li></ol></li><li>c</li></ul>",
);
assert.equal(read('<ul><li>a</li><li class="ql-indent-1">b</li></ul>'), "<ul><li>a<ul><li>b</li></ul></li></ul>");
// Ordinary HTML is left alone
for (const html of ["", "<p>x</p>", "<ul><li>a<ul><li>b</li></ul></li></ul>", "<ol><li>a</li></ol>"]) assert.equal(read(html), html);
console.log("quill-html: ok");
