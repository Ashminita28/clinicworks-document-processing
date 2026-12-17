import assert from "node:assert/strict";
import { test } from "node:test";
import { DocumentRepository } from "../src/repositories/documentRepository";
import { BlobService } from "../src/services/blobService";
import { documentService } from "../src/services/documentService";
import { WorkflowService } from "../src/services/workflowService";
import { WorkflowRequest } from "../src/types/document";
import { HttpError } from "../src/types/httpError";
import { toDocumentDetails, toDocumentRecord } from "../src/utils/documentMapper";
import { documentRow } from "./documentBuilder";

const build = (repository: Partial<DocumentRepository>) => {
  const started: WorkflowRequest[] = [];
  const workflow: WorkflowService = {
    isConfigured: () => true,
    start: async (request) => {
      started.push(request);
    },
  };
  return { service: documentService(repository as DocumentRepository, {} as BlobService, workflow), started };
};

const hasStatus = (status: number) => (err: unknown) => err instanceof HttpError && err.status === status;

test("retry starts the workflow with the new attempt number", async () => {
  const { service, started } = build({ markForRetry: async () => toDocumentRecord(documentRow({ retry_count: 1 })) });
  const { workflowStarted } = await service.retry(1001);
  assert.equal(workflowStarted, true);
  assert.deepEqual(started, [{ documentId: 1001, blobName: "test.pdf", attempt: 1 }]);
});

test("retry returns 409 for a document that is still in progress", async () => {
  const { service, started } = build({
    markForRetry: async () => null,
    findById: async () => toDocumentDetails(documentRow({ status: "Processing" })),
  });
  await assert.rejects(service.retry(1001), hasStatus(409));
  assert.deepEqual(started, []);
});

test("retry returns 404 for a document that does not exist", async () => {
  const { service } = build({ markForRetry: async () => null, findById: async () => null });
  await assert.rejects(service.retry(1001), hasStatus(404));
});
