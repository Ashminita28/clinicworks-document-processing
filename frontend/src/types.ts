export type DocumentStatus = "Pending" | "Processing" | "Success" | "NeedsReview" | "Failed";
export type DocumentType = "BP" | "A1C" | "Unknown";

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
  textSource: "text" | "ocr" | null;
  retryCount: number;
  createdAt: string;
  retryAvailableAt: string | null;
}

export interface SubmitResponse {
  documentId: number;
  status: DocumentStatus;
  workflowStarted: boolean;
  attempt?: number;
  document: DocumentRecord;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  db: "ok" | "unreachable";
}

export type MessageKind = "ok" | "warn" | "error";

export interface Message {
  text: string;
  kind: MessageKind;
}
