import { ADULT_AGE, BP_EXCLUDED_CONTEXTS } from "../constants/bpConstants";
import { REVIEW_REASONS } from "../constants/reviewConstants";
import { Extraction } from "../types/extraction";
import { BpReading, Measure, RuleResult } from "../types/measure";
import { calculateAge } from "../utils/ageCalculator";
import { formatBp, parseBpReading, sumBp } from "../utils/bpReadingParser";
import { excludeContexts } from "../utils/readingFilter";

const removeRepeats = (readings: BpReading[]): BpReading[] =>
  readings.filter(
    (reading, index) =>
      readings.findIndex((other) => formatBp(other) === formatBp(reading) && other.date === reading.date) === index,
  );

const latestDate = (readings: BpReading[]): string | null =>
  readings.reduce<string | null>((latest, { date }) => (date && (!latest || date > latest) ? date : latest), null);

const resolveAge = (extraction: Extraction, readings: BpReading[], today: Date, decisions: string[]): number | null => {
  if (extraction.patientAge !== null) {
    decisions.push(`Age ${extraction.patientAge} is stated in the document`);
    return extraction.patientAge;
  }

  const onDate = latestDate(readings) ?? today.toISOString().slice(0, 10);
  const age = extraction.patientDob ? calculateAge(extraction.patientDob, onDate) : null;
  decisions.push(age === null ? "age unknown" : `Age ${age} calculated from the date of birth on ${onDate}`);
  return age;
};

const selectReading = (readings: BpReading[], decisions: string[], warnings: string[]): BpReading => {
  if (readings.length === 1) {
    decisions.push(`Selected ${formatBp(readings[0])}: only valid reading`);
    return readings[0];
  }

  const latest = latestDate(readings);
  const onLatestDate = readings.filter((reading) => reading.date === latest);
  const areAllDated = readings.every((reading) => reading.date !== null);
  if (areAllDated && onLatestDate.length === 1) {
    decisions.push(`Selected ${formatBp(onLatestDate[0])}: most recent of ${readings.length} valid readings (${latest})`);
    return onLatestDate[0];
  }

  const cause = areAllDated ? `several readings on the latest date ${latest}` : "not every reading has a date";
  const lowest = readings.reduce((low, reading) => (sumBp(reading) < sumBp(low) ? reading : low));
  decisions.push(`Selected ${formatBp(lowest)}: lowest systolic + diastolic of ${readings.length}, because ${cause}`);
  warnings.push(`Most recent reading could not be determined: ${cause}`);
  return lowest;
};

const select = (extraction: Extraction, today = new Date()): RuleResult => {
  const decisions: string[] = [];
  const warnings: string[] = [];
  const candidates = excludeContexts(extraction.readings, BP_EXCLUDED_CONTEXTS, decisions);
  const valid = candidates.map((reading) => parseBpReading(reading, decisions)).filter((reading) => reading !== null);
  const counts = { candidateCount: candidates.length, validCount: valid.length };

  const noResult = (reason: string): RuleResult => {
    decisions.push(`No measure: ${reason}`);
    return { measure: null, classification: null, measureDate: null, reason, decisions, warnings, ...counts };
  };

  const age = resolveAge(extraction, valid, today, decisions);
  if (age === null) warnings.push("Patient age is unknown");
  if (age !== null && age < ADULT_AGE) return noResult(REVIEW_REASONS.under18);
  if (candidates.length === 0) return noResult(REVIEW_REASONS.noCurrentBp);
  if (valid.length === 0) return noResult(REVIEW_REASONS.noValidBp);

  const selected = selectReading(removeRepeats(valid), decisions, warnings);
  if (selected.context === "unknown") warnings.push("Context of the selected reading is unclear");
  return {
    measure: formatBp(selected),
    classification: null,
    measureDate: selected.date,
    reason: null,
    decisions,
    warnings,
    ...counts,
  };
};

export const bpMeasure: Measure = {
  code: "BP",
  select,
};
