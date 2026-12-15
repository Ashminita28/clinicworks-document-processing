export type ResultStatus = "Processing" | "Success" | "NeedsReview" | "Failed";
export type DocumentType = "BP" | "A1C" | "Unknown";
export type TextSource = "text" | "ocr";

export interface SaveResultRequest {
  documentId: number;
  attempt: number;
  status: ResultStatus;
  documentType: DocumentType | null;
  measure: string | null;
  classification: string | null;
  measureDate: string | null;
  confidence: number | null;
  textSource: TextSource | null;
  errorMessage: string | null;
  details: unknown;
}

export type SaveOutcome = "saved" | "stale" | "notFound";
