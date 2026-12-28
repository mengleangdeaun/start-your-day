// Run: node scripts/check-google-form-script.mjs
import assert from "node:assert/strict";
import { googleFormScript } from "../lib/google-form-script.ts";

const choice = (value, correct) => ({ getValue: () => value, isCorrectAnswer: () => correct });
const item = (type, title, points, choices) => {
  const self = { getType: () => type, getTitle: () => title };
  const as = {
    MULTIPLE_CHOICE: "asMultipleChoiceItem",
    CHECKBOX: "asCheckboxItem",
    TEXT: "asTextItem",
    PARAGRAPH_TEXT: "asParagraphTextItem",
  }[type];
  if (as) self[as] = () => ({ getPoints: () => points, getChoices: () => choices });
  return self;
};

const items = [
  item("SECTION_HEADER", "Part 1"),
  item("MULTIPLE_CHOICE", "One", 2, [choice("a", true), choice("b", false)]),
  item("CHECKBOX", "Many", 0, [choice("a", true), choice("b", true)]),
  item("TEXT", "Short", 3),
  item("PARAGRAPH_TEXT", "Long", 0),
];

let logged = "";
new Function("FormApp", "Logger", `${googleFormScript}\nexportFormToJson();`)(
  { getActiveForm: () => ({ getItems: () => items }) },
  { log: (text) => (logged = text) },
);

assert.deepEqual(JSON.parse(logged), [
  { title: "One", type: "MULTIPLE_CHOICE", points: 2, choices: ["a", "b"], answers: ["a"] },
  { title: "Many", type: "CHECKBOX", points: 1, choices: ["a", "b"], answers: ["a", "b"] },
  { title: "Short", type: "TEXT", points: 3, choices: [], answers: [] },
  { title: "Long", type: "PARAGRAPH", points: 1, choices: [], answers: [] },
]);
console.log("google-form-script: ok");
