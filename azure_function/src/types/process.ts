import { Extraction } from "./extraction";
import { TextSource } from "./result";

export interface ProcessDocumentRequest {
  documentId: number;
  blobName: string;
  attempt: number;
}

export interface ProcessDocumentResult {
  documentId: number;
  attempt: number;
  textSource: TextSource | null;
  ocrConfidence: number | null;
  extraction: Extraction | null;
  error?: string;
}
