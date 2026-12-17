import { DocumentRow } from "../src/types/document";

export const documentRow = (overrides: Partial<DocumentRow> = {}): DocumentRow => ({
  id: 1001,
  blob_name: "test.pdf",
  original_name: "test.pdf",
  document_type: null,
  measure: null,
  classification: null,
  measure_date: null,
  processed_at: null,
  processed_by: "User",
  status: "Pending",
  confidence_score: null,
  error_message: null,
  text_source: null,
  retry_count: 0,
  created_at: new Date("2026-12-17T09:00:00Z"),
  last_attempt_at: new Date("2026-12-17T10:00:00Z"),
  ...overrides,
});
