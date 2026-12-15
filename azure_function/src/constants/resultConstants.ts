import { DocumentType, ResultStatus, TextSource } from "../types/result";

export const RESULT_STATUSES: ResultStatus[] = ["Processing", "Success", "NeedsReview", "Failed"];
export const DOCUMENT_TYPES: DocumentType[] = ["BP", "A1C", "Unknown"];
export const TEXT_SOURCES: TextSource[] = ["text", "ocr"];

export const MAX_ERROR_MESSAGE_LENGTH = 1000;
export const FAILED_DOCUMENT_EVENT = "FailedDocument";
