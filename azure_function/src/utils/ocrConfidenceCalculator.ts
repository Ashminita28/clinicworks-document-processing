import { AnalyzeResultOutput } from "@azure-rest/ai-document-intelligence";
import { OCR_CONFIDENCE_DECIMALS } from "../constants/ocrConstants";
import { roundTo } from "./numberUtils";

export const averageWordConfidence = (result: AnalyzeResultOutput): number | null => {
  const confidences = result.pages.flatMap((page) => page.words ?? []).map((word) => word.confidence);
  if (confidences.length === 0) return null;
  const total = confidences.reduce((sum, confidence) => sum + confidence, 0);
  return roundTo(total / confidences.length, OCR_CONFIDENCE_DECIMALS);
};
