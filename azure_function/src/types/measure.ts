import { Extraction, ReadingContext } from "./extraction";
import { DocumentType } from "./result";

export type MeasureCode = Exclude<DocumentType, "Unknown">;

export interface NumberRange {
  min: number;
  max: number;
}

export interface BpReading {
  systolic: number;
  diastolic: number;
  date: string | null;
  context: ReadingContext;
}

export interface A1cReading {
  text: string;
  percent: number;
  date: string | null;
  context: ReadingContext;
}

export interface RuleResult {
  measure: string | null;
  classification: string | null;
  measureDate: string | null;
  reason: string | null;
  decisions: string[];
  warnings: string[];
  candidateCount: number;
  validCount: number;
}

export interface Measure {
  code: MeasureCode;
  select: (extraction: Extraction, today?: Date) => RuleResult;
}
