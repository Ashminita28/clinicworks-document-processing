import assert from "node:assert/strict";
import { test } from "node:test";
import { toDocumentRecord } from "../src/utils/documentMapper";
import { documentRow } from "./documentBuilder";

for (const status of ["Pending", "Processing"] as const) {
  test(`a ${status} document can be retried 10 minutes after its last attempt started`, () => {
    assert.equal(toDocumentRecord(documentRow({ status })).retryAvailableAt, "2026-12-17T10:10:00.000Z");
  });
}

for (const status of ["Success", "NeedsReview", "Failed"] as const) {
  test(`a ${status} document can be retried at any time`, () => {
    assert.equal(toDocumentRecord(documentRow({ status })).retryAvailableAt, null);
  });
}
