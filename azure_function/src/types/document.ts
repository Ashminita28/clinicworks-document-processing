import { TextSource } from "./result";

export interface DocumentInfo {
  name: string;
  sizeBytes?: number;
  contentType?: string;
  uploadedAt?: Date;
}

export interface PdfText {
  text: string;
  pageCount: number;
  charCount: number;
}

export interface OcrText {
  text: string;
  pageCount: number;
  confidence: number | null;
}

export interface DocumentText extends PdfText {
  textSource: TextSource;
  ocrConfidence: number | null;
}
