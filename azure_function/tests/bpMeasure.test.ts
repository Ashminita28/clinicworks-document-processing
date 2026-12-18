import assert from "node:assert/strict";
import { test } from "node:test";
import { bpMeasure } from "../src/measures/bpMeasure";
import { Extraction, Reading } from "../src/types/extraction";
import { extraction, reading } from "./extractionBuilder";

const TODAY = new Date("2026-12-16T00:00:00Z");
const select = (readings: Reading[], patient: Partial<Extraction> = {}) =>
  bpMeasure.select(extraction("BP", { readings, ...patient }), TODAY);

test("ignores the goal and returns the current reading", () => {
  const result = select([reading("130/80", null, "goal"), reading("138/88", "2026-12-02")]);
  assert.equal(result.measure, "138/88");
  assert.equal(result.measureDate, "2026-12-02");
  assert.equal(result.classification, null);
  assert.equal(result.reason, null);
});

for (const context of ["goal", "target", "past", "previous", "reference"] as const) {
  test(`skips a ${context} reading`, () => {
    const result = select([reading("130/80", "2026-12-02", context)]);
    assert.equal(result.measure, null);
    assert.equal(result.reason, "No current blood pressure reading found");
  });
}

test("returns nothing for a stated age under 18", () => {
  const result = select([reading("118/76", "2026-12-03")], { patientAge: 17 });
  assert.equal(result.measure, null);
  assert.equal(result.reason, "Patient under 18");
});

test("accepts a patient of exactly 18", () => {
  assert.equal(select([reading("118/76", "2026-12-03")], { patientAge: 18 }).measure, "118/76");
});

test("calculates the age on the reading date, including the birthday", () => {
  const dob = { patientAge: null, patientDob: "2008-12-03" };
  assert.equal(select([reading("118/76", "2026-12-02")], dob).reason, "Patient under 18");
  assert.equal(select([reading("118/76", "2026-12-03")], dob).measure, "118/76");
});

test("calculates the age today when no reading has a date", () => {
  assert.equal(select([reading("118/76")], { patientAge: null, patientDob: "2008-12-17" }).reason, "Patient under 18");
  assert.equal(select([reading("118/76")], { patientAge: null, patientDob: "2008-12-16" }).measure, "118/76");
});

test("applies the rules and records an unknown age", () => {
  const result = select([reading("138/88", "2026-12-02")], { patientAge: null });
  assert.equal(result.measure, "138/88");
  assert.ok(result.decisions.includes("age unknown"));
});

for (const value of ["138", "138/", "/88", "88/138", "90/90", "261/90", "59/40", "200/161", "120/29", "130-140/80"]) {
  test(`rejects ${value}`, () => {
    const result = select([reading(value, "2026-12-02")]);
    assert.equal(result.measure, null);
    assert.equal(result.reason, "No valid blood pressure reading found");
  });
}

test("accepts the range limits and a written unit", () => {
  assert.equal(select([reading("260/160")]).measure, "260/160");
  assert.equal(select([reading("60/30")]).measure, "60/30");
  assert.equal(select([reading("138 / 88 mmHg")]).measure, "138/88");
});

test("returns the most recent of several dated readings", () => {
  const result = select([
    reading("120/80", "2026-09-05"),
    reading("150/95", "2026-11-15"),
    reading("118/78", "2026-10-10"),
  ]);
  assert.equal(result.measure, "150/95");
  assert.equal(result.measureDate, "2026-11-15");
  assert.ok(result.decisions.some((decision) => decision.includes("most recent")));
});

test("returns the lowest sum when readings have no dates", () => {
  const result = select([reading("150/95"), reading("136/86"), reading("144/90")]);
  assert.equal(result.measure, "136/86");
  assert.equal(result.measureDate, null);
  assert.ok(result.decisions.some((decision) => decision.includes("lowest systolic + diastolic")));
});

test("returns the lowest sum when only some readings have dates", () => {
  assert.equal(select([reading("150/95", "2026-11-15"), reading("136/86")]).measure, "136/86");
});

test("returns the lowest sum when the latest date is tied", () => {
  const result = select([reading("150/95", "2026-11-15"), reading("142/90", "2026-11-15")]);
  assert.equal(result.measure, "142/90");
  assert.equal(result.warnings.length, 1);
});

test("does not treat the same reading listed twice as a tie", () => {
  const result = select([
    reading("138/88", "2026-12-02"),
    reading("120/80", "2026-11-01"),
    reading("138/88", "2026-12-02"),
  ]);
  assert.equal(result.measure, "138/88");
});
