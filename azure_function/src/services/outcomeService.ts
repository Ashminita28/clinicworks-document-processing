import { CONFIDENCE_MIN } from "../constants/confidenceConstants";
import { REVIEW_REASONS } from "../constants/reviewConstants";
import { findMeasure } from "../measures/measureRegistry";
import { DocumentText } from "../types/document";
import { Extraction } from "../types/extraction";
import { RuleResult } from "../types/measure";
import { ProcessDocumentRequest } from "../types/process";
import { SaveResultRequest } from "../types/result";
import { ConfidenceService } from "./confidenceService";

export const outcomeService = (confidence: ConfidenceService) => {
  const findReviewReason = (text: string, rules: RuleResult | null, score: number): string | null => {
    if (!text) return REVIEW_REASONS.noText;
    if (!rules) return REVIEW_REASONS.unknownType;
    if (!rules.measure) return rules.reason;
    if (score < CONFIDENCE_MIN) return `Confidence ${score} is below the minimum of ${CONFIDENCE_MIN}`;
    return null;
  };

  const buildOutcome = (
    { documentId, attempt }: ProcessDocumentRequest,
    { text, textSource, ocrConfidence }: DocumentText,
    extraction: Extraction,
  ): SaveResultRequest => {
    const { documentType, patientAge, patientDob, readings } = extraction;
    const rules = findMeasure(documentType)?.select(extraction) ?? null;
    const { score, breakdown } = confidence.calculate({ documentType, rules, textSource, ocrConfidence });
    const reviewReason = findReviewReason(text, rules, score);

    return {
      documentId,
      attempt,
      status: reviewReason ? "NeedsReview" : "Success",
      documentType,
      measure: rules?.measure ?? null,
      classification: rules?.classification ?? null,
      measureDate: rules?.measureDate ?? null,
      confidence: score,
      textSource,
      errorMessage: reviewReason,
      details: {
        patientAge,
        patientDob,
        readings,
        decisions: rules?.decisions ?? [],
        warnings: rules?.warnings ?? [],
        ocrConfidence,
        scoreBreakdown: breakdown,
      },
    };
  };

  const buildFailure = (
    { documentId, attempt }: ProcessDocumentRequest,
    document: DocumentText | null,
    errorMessage: string,
  ): SaveResultRequest => ({
    documentId,
    attempt,
    status: "Failed",
    documentType: null,
    measure: null,
    classification: null,
    measureDate: null,
    confidence: null,
    textSource: document?.textSource ?? null,
    errorMessage,
    details: null,
  });

  return {
    buildOutcome,
    buildFailure,
  };
};

export type OutcomeService = ReturnType<typeof outcomeService>;
