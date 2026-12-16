import { READING_CONTEXTS } from "../constants/extractionConstants";
import { DOCUMENT_TYPES } from "../constants/resultConstants";
import { DateOrder } from "../types/date";
import { Extraction, Reading } from "../types/extraction";
import { detectDateOrder, isNumericDate, resolveNumericDate } from "./dateResolver";

const malformed = (detail: string): Error => new Error(`Malformed AI response: ${detail}`);

const parseObject = (field: string, value: unknown): Record<string, unknown> => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw malformed(`${field} must be an object`);
  return value as Record<string, unknown>;
};

const parseText = (field: string, value: unknown): string => {
  if (typeof value !== "string" || !value.trim()) throw malformed(`${field} must be a non-empty string`);
  return value.trim();
};

const parseOneOf = <T extends string>(field: string, value: unknown, allowed: T[]): T => {
  const match = allowed.find((candidate) => candidate === value);
  if (!match) throw malformed(`${field} must be one of ${allowed.join(", ")}`);
  return match;
};

const parseNullableDate = (field: string, value: unknown): string | null => {
  if (value === null) return null;
  const text = parseText(field, value);
  const date = new Date(`${text}T00:00:00Z`);
  const isRealDate = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || !isRealDate) throw malformed(`${field} must be a YYYY-MM-DD date or null`);
  return text;
};

const parseNullableText = (field: string, value: unknown): string | null =>
  value === null ? null : parseText(field, value);

const resolveDate = (dateText: string | null, modelDate: string | null, order: DateOrder): string | null => {
  if (!dateText) return null;
  return isNumericDate(dateText) ? resolveNumericDate(dateText, order) : modelDate;
};

const parseNullableAge = (value: unknown): number | null => {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw malformed("patientAge must be a non-negative number or null");
  }
  return value;
};

const parseReading = (value: unknown, index: number, order: DateOrder): Reading => {
  const field = `readings[${index}]`;
  const input = parseObject(field, value);
  const sourceText = parseText(`${field}.sourceText`, input.sourceText);
  const dateText = parseNullableText(`${field}.dateText`, input.dateText);
  const date = resolveDate(dateText, parseNullableDate(`${field}.date`, input.date), order);
  const isDateLost = date === null && dateText !== null && !sourceText.includes(dateText);

  return {
    value: parseText(`${field}.value`, input.value),
    date,
    context: parseOneOf(`${field}.context`, input.context, READING_CONTEXTS),
    sourceText: isDateLost ? `${sourceText} | ${dateText}` : sourceText,
  };
};

const parseJson = (json: string): unknown => {
  try {
    return JSON.parse(json);
  } catch {
    throw malformed("not valid JSON");
  }
};

export const parseExtraction = (json: string, documentText: string): Extraction => {
  const input = parseObject("response", parseJson(json));
  if (!Array.isArray(input.readings)) throw malformed("readings must be an array");
  const order = detectDateOrder(documentText);

  return {
    documentType: parseOneOf("documentType", input.documentType, DOCUMENT_TYPES),
    patientAge: parseNullableAge(input.patientAge),
    patientDob: resolveDate(
      parseNullableText("patientDobText", input.patientDobText),
      parseNullableDate("patientDob", input.patientDob),
      order,
    ),
    readings: input.readings.map((reading, index) => parseReading(reading, index, order)),
  };
};
