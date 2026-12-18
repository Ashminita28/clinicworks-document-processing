import { CONFIDENCE_WEIGHTS, PARTIAL_SCORE, SCORE_DECIMALS } from "../constants/confidenceConstants";
import { ConfidenceInput, ConfidenceResult, ScoreBreakdown } from "../types/confidence";
import { RuleResult } from "../types/measure";
import { roundTo } from "../utils/numberUtils";

export const confidenceService = () => {
  const scoreCompleteness = (rules: RuleResult | null): number => {
    if (!rules?.measure) return 0;
    return rules.measureDate ? 1 : PARTIAL_SCORE;
  };

  const scoreFormat = (rules: RuleResult | null): number =>
    rules?.candidateCount ? roundTo(rules.validCount / rules.candidateCount, SCORE_DECIMALS) : 0;

  const scoreBusinessRules = (rules: RuleResult | null): number => {
    if (!rules?.measure) return 0;
    return rules.warnings.length === 0 ? 1 : PARTIAL_SCORE;
  };

  const calculate = ({ documentType, rules, textSource, ocrConfidence }: ConfidenceInput): ConfidenceResult => {
    const breakdown: ScoreBreakdown = {
      responseQuality: documentType === "Unknown" ? PARTIAL_SCORE : 1,
      completeness: scoreCompleteness(rules),
      formatValidation: scoreFormat(rules),
      businessRules: scoreBusinessRules(rules),
      ocrFactor: textSource === "ocr" ? (ocrConfidence ?? 0) : 1,
    };

    const weighted =
      breakdown.responseQuality * CONFIDENCE_WEIGHTS.responseQuality +
      breakdown.completeness * CONFIDENCE_WEIGHTS.completeness +
      breakdown.formatValidation * CONFIDENCE_WEIGHTS.formatValidation +
      breakdown.businessRules * CONFIDENCE_WEIGHTS.businessRules;

    return { score: roundTo(weighted * breakdown.ocrFactor, SCORE_DECIMALS), breakdown };
  };

  return {
    calculate,
  };
};

export type ConfidenceService = ReturnType<typeof confidenceService>;
