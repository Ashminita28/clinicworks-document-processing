import { ReadingContext } from "../types/extraction";
import { NumberRange } from "../types/measure";

export const PREDIABETES_FROM = 5.7;
export const DIABETES_ABOVE = 5.9;
export const A1C_RANGE: NumberRange = { min: 3, max: 20 };
export const A1C_EXCLUDED_CONTEXTS: ReadingContext[] = ["goal", "target", "reference"];
export const A1C_FORMAT = /^(\d{1,2}(?:\.\d+)?)\s*%?$/;
