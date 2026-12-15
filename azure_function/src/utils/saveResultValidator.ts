import { DOCUMENT_TYPES, MAX_ERROR_MESSAGE_LENGTH, RESULT_STATUSES, TEXT_SOURCES } from "../constants/resultConstants";
import { SaveResultRequest } from "../types/result";
import { validationError } from "./validationError";

const isMissing = (value: unknown): boolean => value === undefined || value === null;

const parseInteger = (field: string, value: unknown, min: number): number => {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min) {
    throw validationError(`${field} must be an integer of at least ${min}`);
  }
  return value;
};

const parseOneOf = <T extends string>(field: string, value: unknown, allowed: T[]): T => {
  const match = allowed.find((candidate) => candidate === value);
  if (!match) throw validationError(`${field} must be one of ${allowed.join(", ")}`);
  return match;
};

const parseOptionalOneOf = <T extends string>(field: string, value: unknown, allowed: T[]): T | null =>
  isMissing(value) ? null : parseOneOf(field, value, allowed);

const parseOptionalText = (field: string, value: unknown): string | null => {
  if (isMissing(value)) return null;
  if (typeof value !== "string") throw validationError(`${field} must be a string`);
  return value.trim() || null;
};

const parseOptionalDate = (field: string, value: unknown): string | null => {
  const text = parseOptionalText(field, value);
  if (text === null) return null;

  const date = new Date(`${text}T00:00:00Z`);
  const isRealDate = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || !isRealDate) {
    throw validationError(`${field} must be a valid date in YYYY-MM-DD format`);
  }
  return text;
};

const parseOptionalConfidence = (value: unknown): number | null => {
  if (isMissing(value)) return null;
  if (typeof value !== "number" || !(value >= 0 && value <= 1)) {
    throw validationError("confidence must be a number between 0 and 1");
  }
  return value;
};

export const parseSaveResultRequest = (body: unknown): SaveResultRequest => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError("Request body must be a JSON object");
  }
  const input = body as Record<string, unknown>;

  const result: SaveResultRequest = {
    documentId: parseInteger("documentId", input.documentId, 1),
    attempt: parseInteger("attempt", input.attempt, 0),
    status: parseOneOf("status", input.status, RESULT_STATUSES),
    documentType: parseOptionalOneOf("documentType", input.documentType, DOCUMENT_TYPES),
    measure: parseOptionalText("measure", input.measure),
    classification: parseOptionalText("classification", input.classification),
    measureDate: parseOptionalDate("measureDate", input.measureDate),
    confidence: parseOptionalConfidence(input.confidence),
    textSource: parseOptionalOneOf("textSource", input.textSource, TEXT_SOURCES),
    errorMessage: parseOptionalText("errorMessage", input.errorMessage)?.slice(0, MAX_ERROR_MESSAGE_LENGTH) ?? null,
    details: input.details ?? null,
  };

  if (result.status === "Success" && (!result.measure || !result.documentType || result.documentType === "Unknown")) {
    throw validationError("A Success result needs a measure and a documentType of BP or A1C");
  }
  return result;
};
