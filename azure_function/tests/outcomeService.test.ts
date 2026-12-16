import assert from "node:assert/strict";
import { test } from "node:test";
import { confidenceService } from "../src/services/confidenceService";
import { outcomeService } from "../src/services/outcomeService";
import { processService } from "../src/services/processService";
import { DocumentText } from "../src/types/document";
import { Extraction } from "../src/types/extraction";
import { SaveResultRequest } from "../src/types/result";
import { parseSaveResultRequest } from "../src/utils/saveResultValidator";
import { extraction, reading } from "./extractionBuilder";

const REQUEST = { documentId: 1001, blobName: "test.pdf", attempt: 2 };
const TEXT: DocumentText = { text: "text", pageCount: 1, charCount: 4, textSource: "text", ocrConfidence: null };
const scan = (ocrConfidence: number): DocumentText => ({ ...TEXT, textSource: "ocr", ocrConfidence });

const outcomes = outcomeService(confidenceService());

const assertAcceptedBySaveResult = (result: SaveResultRequest): void =>
  assert.deepEqual(parseSaveResultRequest(JSON.parse(JSON.stringify(result))), result);

const outcome = (input: Extraction, document = TEXT): SaveResultRequest => {
  const result = outcomes.buildOutcome(REQUEST, document, input);
  assertAcceptedBySaveResult(result);
  return result;
};

const run = (extractText: () => Promise<DocumentText | null>, extractReadings: () => Promise<Extraction>) =>
  processService({ extract: extractText }, { extract: extractReadings }, outcomes).process(REQUEST);

const goodBp = extraction("BP", { readings: [reading("138/88", "2026-12-02")] });

test("Success for a valid BP document", () => {
  const result = outcome(goodBp);
  assert.equal(result.status, "Success");
  assert.equal(result.documentId, 1001);
  assert.equal(result.attempt, 2);
  assert.equal(result.measure, "138/88");
  assert.equal(result.confidence, 1);
  assert.equal(result.errorMessage, null);
});

test("Success for a valid A1C document, with the classification", () => {
  const result = outcome(extraction("A1C", { readings: [reading("7.4%", "2026-11-20")] }));
  assert.equal(result.status, "Success");
  assert.equal(result.measure, "7.4% (Diabetes)");
  assert.equal(result.classification, "Diabetes");
});

test("details hold every reading, the decisions and the score breakdown", () => {
  const readings = [reading("130/80", null, "goal"), reading("138/88", "2026-12-02")];
  const details = outcome(extraction("BP", { readings })).details as Record<string, unknown>;
  assert.deepEqual(details.readings, readings);
  assert.ok((details.decisions as string[]).includes("Skipped 130/80: context is goal"));
  assert.ok(details.scoreBreakdown);
});

test("NeedsReview for an Unknown document", () => {
  const result = outcome(extraction("Unknown"));
  assert.equal(result.status, "NeedsReview");
  assert.equal(result.errorMessage, "Document type is not BP or A1C");
});

test("NeedsReview for a patient under 18", () => {
  const result = outcome(extraction("BP", { patientAge: 15, readings: [reading("118/76", "2026-12-03")] }));
  assert.equal(result.status, "NeedsReview");
  assert.equal(result.errorMessage, "Patient under 18");
  assert.equal(result.measure, null);
});

test("NeedsReview when there is no valid value", () => {
  const result = outcome(extraction("BP", { readings: [reading("138/", "2026-12-02")] }));
  assert.equal(result.status, "NeedsReview");
  assert.equal(result.errorMessage, "No valid blood pressure reading found");
});

test("NeedsReview for low OCR confidence, keeping the measure for the reviewer", () => {
  const result = outcome(goodBp, scan(0.59));
  assert.equal(result.status, "NeedsReview");
  assert.equal(result.measure, "138/88");
  assert.equal(result.errorMessage, "Confidence 0.59 is below the minimum of 0.6");
});

test("Success when the score is exactly the minimum", () => {
  assert.equal(outcome(goodBp, scan(0.6)).status, "Success");
});

test("Failed when text extraction fails", async () => {
  const result = await run(
    () => Promise.reject(new Error("OCR failed: timeout")),
    async () => goodBp,
  );
  assert.equal(result.status, "Failed");
  assert.equal(result.errorMessage, "OCR failed: timeout");
  assertAcceptedBySaveResult(result);
});

test("Failed when the AI step fails, keeping the text source", async () => {
  const result = await run(
    async () => scan(0.9),
    () => Promise.reject(new Error("AI extraction failed: Malformed AI response: not valid JSON")),
  );
  assert.equal(result.status, "Failed");
  assert.equal(result.textSource, "ocr");
  assertAcceptedBySaveResult(result);
});

test("a blank document needs review and does not call the AI", async () => {
  const result = await run(
    async () => ({ ...TEXT, text: "" }),
    () => Promise.reject(new Error("must not be called")),
  );
  assert.equal(result.status, "NeedsReview");
  assert.equal(result.errorMessage, "No readable text found in the document");
});

test("returns null when the file does not exist", async () => {
  assert.equal(await run(async () => null, async () => goodBp), null);
});
