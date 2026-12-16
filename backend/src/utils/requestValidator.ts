import { DOCUMENT_STATUSES, MAX_PROCESSED_BY_LENGTH } from "../constants/documentConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { DocumentStatus } from "../types/document";
import { HttpError } from "../types/httpError";

export const parseId = (raw: unknown): number => {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(HTTP_STATUS.BAD_REQUEST, "Invalid document id");
  }
  return id;
};

export const parseProcessedBy = (raw: unknown): string | undefined => {
  if (typeof raw !== "string") return undefined;

  const value = raw.trim();
  if (value.length > MAX_PROCESSED_BY_LENGTH) {
    throw new HttpError(HTTP_STATUS.BAD_REQUEST, `processedBy must be at most ${MAX_PROCESSED_BY_LENGTH} characters`);
  }
  return value || undefined;
};

export const parseStatus = (raw: unknown): DocumentStatus | undefined => {
  if (raw === undefined) return undefined;

  const status = DOCUMENT_STATUSES.find((candidate) => candidate === raw);
  if (!status) {
    throw new HttpError(HTTP_STATUS.BAD_REQUEST, `status must be one of ${DOCUMENT_STATUSES.join(", ")}`);
  }
  return status;
};
