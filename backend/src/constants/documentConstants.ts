import { DocumentStatus } from "../types/document";

export const DOCUMENT_STATUSES: DocumentStatus[] = ["Pending", "Processing", "Success", "NeedsReview", "Failed"];
export const RETRYABLE_STATUSES: DocumentStatus[] = ["Success", "NeedsReview", "Failed"];
export const IN_PROGRESS_STATUSES: DocumentStatus[] = ["Pending", "Processing"];
export const STUCK_AFTER_MINUTES = 10;

export const DEFAULT_PROCESSED_BY = "User";
export const MAX_PROCESSED_BY_LENGTH = 100;
export const MAX_ERROR_MESSAGE_LENGTH = 1000;
export const MAX_LISTED_DOCUMENTS = 500;

export const PDF_MIME_TYPE = "application/pdf";
export const UPLOAD_FIELD_NAME = "file";
export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
