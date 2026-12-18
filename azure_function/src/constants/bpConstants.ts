import { ReadingContext } from "../types/extraction";
import { NumberRange } from "../types/measure";

export const ADULT_AGE = 18;
export const SYSTOLIC_RANGE: NumberRange = { min: 60, max: 260 };
export const DIASTOLIC_RANGE: NumberRange = { min: 30, max: 160 };
export const BP_EXCLUDED_CONTEXTS: ReadingContext[] = ["goal", "target", "past", "previous", "reference"];
export const BP_FORMAT = /^(\d{2,3})\s*\/\s*(\d{2,3})\s*(?:mm\s*Hg)?$/i;
