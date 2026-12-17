import { RETRYABLE_STATUSES, STUCK_AFTER_MINUTES } from "../constants/documentConstants";
import { DocumentDetails, DocumentRecord, DocumentRow } from "../types/document";

const toRetryAvailableAt = ({ status, last_attempt_at }: DocumentRow): string | null =>
  RETRYABLE_STATUSES.includes(status)
    ? null
    : new Date(last_attempt_at.getTime() + STUCK_AFTER_MINUTES * 60_000).toISOString();

export const toDocumentRecord = (row: DocumentRow): DocumentRecord => ({
  id: row.id,
  blobName: row.blob_name,
  originalName: row.original_name,
  documentType: row.document_type,
  measure: row.measure,
  classification: row.classification,
  measureDate: row.measure_date,
  processedAt: row.processed_at ? row.processed_at.toISOString() : null,
  processedBy: row.processed_by,
  status: row.status,
  confidenceScore: row.confidence_score,
  errorMessage: row.error_message,
  textSource: row.text_source,
  retryCount: row.retry_count,
  createdAt: row.created_at.toISOString(),
  retryAvailableAt: toRetryAvailableAt(row),
});

export const toDocumentDetails = (row: DocumentRow): DocumentDetails => ({
  ...toDocumentRecord(row),
  extractionDetails: row.extraction_details ?? null,
});
