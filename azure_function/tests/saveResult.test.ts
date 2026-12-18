import "./testEnv";
import assert from "node:assert/strict";
import { test } from "node:test";
import { HttpRequest, InvocationContext } from "@azure/functions";
import { Database } from "../src/config/database";
import { saveResultFunction } from "../src/functions/saveResult";
import { resultRepository } from "../src/repositories/resultRepository";
import { resultService } from "../src/services/resultService";

const PROCESS_OUTPUT = {
  documentId: 1005,
  attempt: 0,
  status: "Success",
  documentType: "BP",
  measure: "134/84",
  classification: null,
  measureDate: "2026-12-04",
  confidence: 1,
  textSource: "text",
  errorMessage: null,
  details: {
    patientAge: 54,
    patientDob: null,
    readings: [
      {
        value: "152/96",
        date: "2026-06-12",
        context: "previous",
        sourceText: "Previous blood pressure on 12/06/2026: 152/96 mmHg",
      },
      { value: "134/84", date: "2026-12-04", context: "current", sourceText: "Blood Pressure: 134/84 mmHg" },
    ],
    decisions: [
      "Skipped 152/96: context is previous",
      "Age 54 is stated in the document",
      "Selected 134/84: only valid reading",
    ],
    warnings: [],
    ocrConfidence: null,
    scoreBreakdown: { responseQuality: 1, completeness: 1, formatValidation: 1, businessRules: 1, ocrFactor: 1 },
  },
};

const send = async (body: string, row: { id: number; retryCount: number } | null) => {
  const updates: unknown[][] = [];
  const query = async (sql: string, params: unknown[] = []) => {
    const isUpdate = sql.startsWith("UPDATE");
    const matches = row?.id === params[0] && (!isUpdate || row?.retryCount === params[1]);
    if (isUpdate && matches) updates.push(params);
    return { rowCount: matches ? 1 : 0 };
  };
  const database = { query } as unknown as Database;
  const request = new HttpRequest({ method: "POST", url: "http://localhost/api/save-result", body: { string: body } });
  const logs: string[] = [];
  const context = new InvocationContext({ logHandler: (_level, ...args) => logs.push(args.join(" ")) });

  const response = await saveResultFunction(resultService(resultRepository(database))).handler(request, context);
  return { response, updates, logs };
};

test("saves the process-document output unchanged, with details in extraction_details", async () => {
  const { response, updates } = await send(JSON.stringify(PROCESS_OUTPUT), { id: 1005, retryCount: 0 });
  assert.equal(response.status, 204);
  assert.equal(updates.length, 1);
  assert.equal(updates[0][7], 1);
  assert.deepEqual(JSON.parse(updates[0][10] as string), PROCESS_OUTPUT.details);
});

test("returns 200 with updated false for a stale attempt", async () => {
  const { response, updates } = await send(JSON.stringify(PROCESS_OUTPUT), { id: 1005, retryCount: 1 });
  assert.equal(response.status, 200);
  assert.deepEqual(response.jsonBody, { updated: false, reason: "stale" });
  assert.equal(updates.length, 0);
});

const failure = (errorMessage: string | null) =>
  JSON.stringify({ documentId: 1005, attempt: 2, status: "Failed", errorMessage });

const failureLogs = (logs: string[]) => logs.filter((line) => line.startsWith("DOCUMENT_FAILED"));

test("logs one DOCUMENT_FAILED line when a document fails", async () => {
  const { logs } = await send(failure("PDF text extraction failed:\nInvalid PDF structure."), { id: 1005, retryCount: 2 });
  assert.deepEqual(failureLogs(logs), [
    "DOCUMENT_FAILED documentId=1005 attempt=2 reason=PDF text extraction failed: Invalid PDF structure.",
  ]);
});

test("logs the reason as unknown when a failure has no message", async () => {
  const { logs } = await send(failure(null), { id: 1005, retryCount: 2 });
  assert.deepEqual(failureLogs(logs), ["DOCUMENT_FAILED documentId=1005 attempt=2 reason=unknown"]);
});

test("does not log DOCUMENT_FAILED for a stale failure or a success", async () => {
  const stale = await send(failure("old run"), { id: 1005, retryCount: 3 });
  const success = await send(JSON.stringify(PROCESS_OUTPUT), { id: 1005, retryCount: 0 });
  assert.deepEqual(failureLogs([...stale.logs, ...success.logs]), []);
});

test("returns 404 when the document does not exist", async () => {
  const { response } = await send(JSON.stringify(PROCESS_OUTPUT), null);
  assert.equal(response.status, 404);
});

for (const [name, body] of [
  ["empty", ""],
  ["the expression as plain text", "body('Process_document')"],
]) {
  test(`returns 400 when the body is ${name}`, async () => {
    const { response } = await send(body, { id: 1005, retryCount: 0 });
    assert.equal(response.status, 400);
    assert.deepEqual(response.jsonBody, { error: "Request body must be valid JSON" });
  });
}
