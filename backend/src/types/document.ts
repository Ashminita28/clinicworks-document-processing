export type DocumentStatus = "Pending" | "Processing" | "Success" | "NeedsReview" | "Failed";
export type DocumentType = "BP" | "A1C" | "Unknown";
export type TextSource = "text" | "ocr";

export interface DocumentRow {
  id: number;
  blob_name: string;
  original_name: string;
  document_type: DocumentType | null;
  measure: string | null;
  classification: string | null;
  measure_date: string | null;
  processed_at: Date | null;
  processed_by: string;
  status: DocumentStatus;
  confidence_score: number | null;
  error_message: string | null;
  text_source: TextSource | null;
  retry_count: number;
  created_at: Date;
  last_attempt_at: Date;
  extraction_details?: unknown;
}

export interface DocumentRecord {
  id: number;
  blobName: string;
  originalName: string;
  documentType: DocumentType | null;
  measure: string | null;
  classification: string | null;
  measureDate: string | null;
  processedAt: string | null;
  processedBy: string;
  status: DocumentStatus;
  confidenceScore: number | null;
  errorMessage: string | null;
  textSource: TextSource | null;
  retryCount: number;
  createdAt: string;
  retryAvailableAt: string | null;
}

export interface DocumentDetails extends DocumentRecord {
  extractionDetails: unknown;
}

export interface UploadedFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
}

export interface DocumentFile {
  originalName: string;
  stream: NodeJS.ReadableStream;
}

export interface SubmitResult {
  document: DocumentRecord;
  workflowStarted: boolean;
}

export interface WorkflowRequest {
  documentId: number;
  blobName: string;
  attempt: number;
}
