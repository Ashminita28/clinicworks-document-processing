import assert from "node:assert/strict";
import { test } from "node:test";
import { CONFIDENCE_WEIGHTS } from "../src/constants/confidenceConstants";
import { RuleResult } from "../src/types/measure";
import { confidenceService } from "../src/services/confidenceService";

const rules = (overrides: Partial<RuleResult> = {}): RuleResult => ({
  measure: "138/88",
  classification: null,
  measureDate: "2026-12-02",
  reason: null,
  decisions: [],
  warnings: [],
  candidateCount: 1,
  validCount: 1,
  ...overrides,
});

const score = (result: RuleResult | null, ocrConfidence: number | null = null) =>
  confidenceService().calculate({
    documentType: result ? "BP" : "Unknown",
    rules: result,
    textSource: ocrConfidence === null ? "text" : "ocr",
    ocrConfidence,
  });

test("weights add up to 1", () => {
  const total = Object.values(CONFIDENCE_WEIGHTS).reduce((sum: number, weight) => sum + weight, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("gives a complete text document the full score", () => {
  const { score: value, breakdown } = score(rules());
  assert.equal(value, 1);
  assert.deepEqual(breakdown, {
    responseQuality: 1,
    completeness: 1,
    formatValidation: 1,
    businessRules: 1,
    ocrFactor: 1,
  });
});

test("lowers the score for a missing date, warnings and invalid candidates", () => {
  assert.equal(score(rules({ measureDate: null })).score, 0.85);
  assert.equal(score(rules({ warnings: ["Patient age is unknown"] })).score, 0.85);
  assert.equal(score(rules({ candidateCount: 2 })).score, 0.9);
});

test("scales the score by the OCR word confidence", () => {
  assert.equal(score(rules(), 0.9).score, 0.9);
  assert.equal(score(rules(), 0.4).score, 0.4);
});

test("scores an OCR document without word confidence as 0", () => {
  const result = confidenceService().calculate({ documentType: "BP", rules: rules(), textSource: "ocr", ocrConfidence: null });
  assert.equal(result.score, 0);
});

test("scores an Unknown document low", () => {
  assert.equal(score(null).score, 0.1);
});
