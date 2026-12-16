import { DocumentType } from "./result";

export type ReadingContext = "current" | "goal" | "target" | "past" | "previous" | "reference" | "unknown";

export interface Reading {
  value: string;
  date: string | null;
  context: ReadingContext;
  sourceText: string;
}

export interface Extraction {
  documentType: DocumentType;
  patientAge: number | null;
  patientDob: string | null;
  readings: Reading[];
}

export interface AiExtractor {
  extract: (text: string) => Promise<Extraction>;
}
