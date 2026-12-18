import { ProcessDocumentRequest } from "../types/process";
import { validationError } from "./validationError";

const parseInteger = (field: string, value: unknown, min: number): number => {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min) {
    throw validationError(`${field} must be an integer of at least ${min}`);
  }
  return value;
};

const parseBlobName = (value: unknown): string => {
  if (typeof value !== "string" || !value.trim()) throw validationError("blobName must be a non-empty string");
  return value;
};

export const parseProcessDocumentRequest = (body: unknown): ProcessDocumentRequest => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError("Request body must be a JSON object");
  }
  const input = body as Record<string, unknown>;

  return {
    documentId: parseInteger("documentId", input.documentId, 1),
    blobName: parseBlobName(input.blobName),
    attempt: parseInteger("attempt", input.attempt, 0),
  };
};
