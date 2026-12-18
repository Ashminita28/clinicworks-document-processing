import assert from "node:assert/strict";
import { test } from "node:test";
import { canRetry } from "../src/utils/retryChecker";

const NOW = Date.parse("2026-12-17T10:10:00Z");

test("a finished document can be retried", () => {
  assert.equal(canRetry({ retryAvailableAt: null }, NOW), true);
});

test("a document still in progress cannot be retried", () => {
  assert.equal(canRetry({ retryAvailableAt: "2026-12-17T10:10:01Z" }, NOW), false);
});

test("a stuck document can be retried", () => {
  assert.equal(canRetry({ retryAvailableAt: "2026-12-17T10:10:00Z" }, NOW), true);
});
