import { A1C_EXCLUDED_CONTEXTS, DIABETES_ABOVE, PREDIABETES_FROM } from "../constants/a1cConstants";
import { REVIEW_REASONS } from "../constants/reviewConstants";
import { Extraction } from "../types/extraction";
import { Measure, RuleResult } from "../types/measure";
import { parseA1cReading } from "../utils/a1cReadingParser";
import { excludeContexts } from "../utils/readingFilter";

const classify = (percent: number): string => {
  if (percent > DIABETES_ABOVE) return "Diabetes";
  return percent >= PREDIABETES_FROM ? "Prediabetes" : "Normal";
};

const select = (extraction: Extraction): RuleResult => {
  const decisions: string[] = [];
  const warnings: string[] = [];
  const candidates = excludeContexts(extraction.readings, A1C_EXCLUDED_CONTEXTS, decisions);
  const valid = candidates.map((reading) => parseA1cReading(reading, decisions)).filter((reading) => reading !== null);
  const counts = { candidateCount: candidates.length, validCount: valid.length };

  if (valid.length === 0) {
    const reason = candidates.length === 0 ? REVIEW_REASONS.noA1cResult : REVIEW_REASONS.noValidA1c;
    decisions.push(`No measure: ${reason}`);
    return { measure: null, classification: null, measureDate: null, reason, decisions, warnings, ...counts };
  }

  const selected = valid.reduce((low, reading) => (reading.percent < low.percent ? reading : low));
  const classification = classify(selected.percent);
  decisions.push(
    valid.length === 1
      ? `Selected ${selected.text}%: only valid value`
      : `Selected ${selected.text}%: lowest of ${valid.length} valid values`,
    `Classified as ${classification}`,
  );
  if (selected.context === "unknown") warnings.push("Context of the selected value is unclear");

  return {
    measure: `${selected.text}% (${classification})`,
    classification,
    measureDate: selected.date,
    reason: null,
    decisions,
    warnings,
    ...counts,
  };
};

export const a1cMeasure: Measure = {
  code: "A1C",
  select,
};
