// Run: node scripts/check-color.mjs
import assert from "node:assert/strict";
import { PALETTE, hexToHsv, hsvToHex, parseHex } from "../lib/color.ts";

for (const [text, hex] of [
  ["#0d9488", "#0d9488"],
  ["0D9488", "#0d9488"],
  ["  #0d9488\n", "#0d9488"],
  ["#abc", "#aabbcc"],
])
  assert.equal(parseHex(text), hex);
for (const text of ["", "#", "#12", "#1234", "#0d948880", "##0d9488", "#0d948g", "teal"])
  assert.equal(parseHex(text), null, text);

assert.deepEqual(hexToHsv("#00ff00"), { h: 120, s: 100, v: 100 });
assert.equal(hsvToHex({ h: 360, s: 100, v: 100 }), "#ff0000");

// Every color comes back unchanged
const hexes = PALETTE.map((color) => color.value);
for (let n = 0; n <= 0xffffff; n += 4999) hexes.push(`#${n.toString(16).padStart(6, "0")}`);
assert.deepEqual(hexes.map((hex) => hsvToHex(hexToHsv(hex))), hexes);

// Gray has no hue, so it keeps the one it is given
assert.deepEqual(hexToHsv("#000000", 174), { h: 174, s: 0, v: 0 });

console.log("color checks passed");
