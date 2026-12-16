import { RuleResult } from "./measure";
import { DocumentType, TextSource } from "./result";

export interface ConfidenceInput {
  documentType: DocumentType;
  rules: RuleResult | null;
  textSource: TextSource;
  ocrConfidence: number | null;
}

export interface ScoreBreakdown {
  responseQuality: number;
  completeness: number;
  formatValidation: number;
  businessRules: number;
  ocrFactor: number;
}

export interface ConfidenceResult {
  score: number;
  breakdown: ScoreBreakdown;
}
