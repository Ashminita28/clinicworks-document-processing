export const DEFAULT_BLOB_CONTAINER = "documents";
export const DEFAULT_GREETING_NAME = "world";

export const ROUTES = {
  documentInfo: "documents/{blobName}",
  saveResult: "save-result",
  processDocument: "process-document",
} as const;
