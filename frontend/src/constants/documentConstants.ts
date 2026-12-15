import type { DocumentStatus } from "../types";

export const IN_PROGRESS_STATUSES: DocumentStatus[] = ["Pending", "Processing"];
export const STATUS_FILTERS: DocumentStatus[] = ["Success", "NeedsReview", "Failed", "Processing", "Pending"];

export const STATUS_LABELS: Record<DocumentStatus, string> = {
  Pending: "Pending",
  Processing: "Processing",
  Success: "Success",
  NeedsReview: "Needs Review",
  Failed: "Failed",
};

export const TABLE_COLUMNS = [
  "Document ID",
  "File",
  "Type",
  "Measure",
  "Measure Date",
  "Date Processed",
  "Processed By",
  "Status",
  "Confidence",
  "Action",
];

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MAX_PROCESSED_BY_LENGTH = 100;
export const ACCEPTED_FILE_TYPES = "application/pdf,.pdf";
