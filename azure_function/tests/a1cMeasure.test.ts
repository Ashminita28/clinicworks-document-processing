import assert from "node:assert/strict";
import { test } from "node:test";
import { a1cMeasure } from "../src/measures/a1cMeasure";
import { Reading } from "../src/types/extraction";
import { extraction, reading } from "./extractionBuilder";

const select = (readings: Reading[]) => a1cMeasure.select(extraction("A1C", { readings }));

const LIMITS = [
  ["5.6%", "Normal"],
  ["5.7%", "Prediabetes"],
  ["5.9%", "Prediabetes"],
  ["6.0%", "Diabetes"],
  ["7.4%", "Diabetes"],
];

for (const [value, classification] of LIMITS) {
  test(`classifies ${value} as ${classification}`, () => {
    const result = select([reading(value, "2026-11-20")]);
    assert.equal(result.measure, `${value} (${classification})`);
    assert.equal(result.classification, classification);
    assert.equal(result.measureDate, "2026-11-20");
  });
}

test("ignores reference range and goal text", () => {
  const result = select([
    reading("6.1%", "2026-11-25"),
    reading("4.0-5.6%", null, "reference"),
    reading("5.0%", null, "reference"),
    reading("5.5%", null, "goal"),
    reading("5.4%", null, "target"),
  ]);
  assert.equal(result.measure, "6.1% (Diabetes)");
});

test("rejects a range even when its context is wrong", () => {
  const result = select([reading("4.0-5.6%"), reading("<5.7%")]);
  assert.equal(result.measure, null);
  assert.equal(result.reason, "No valid HbA1c value found");
});

test("returns the lowest value and keeps previous and past patient results", () => {
  const result = select([
    reading("7.4%", "2026-11-20"),
    reading("6.8%", "2026-05-20", "previous"),
    reading("7.0%", "2025-11-20", "past"),
  ]);
  assert.equal(result.measure, "6.8% (Diabetes)");
  assert.equal(result.measureDate, "2026-05-20");
});

test("accepts 3 to 20 only, with or without the percent sign", () => {
  assert.equal(select([reading("2.9%")]).measure, null);
  assert.equal(select([reading("20.1%")]).measure, null);
  assert.equal(select([reading("3%")]).measure, "3% (Normal)");
  assert.equal(select([reading("20")]).measure, "20% (Diabetes)");
});

test("reports when there is no patient result", () => {
  assert.equal(select([reading("7.0%", null, "goal")]).reason, "No HbA1c patient result found");
});
