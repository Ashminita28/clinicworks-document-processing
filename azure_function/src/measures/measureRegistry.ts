import { Measure } from "../types/measure";
import { DocumentType } from "../types/result";
import { a1cMeasure } from "./a1cMeasure";
import { bpMeasure } from "./bpMeasure";

const MEASURES: Measure[] = [
  bpMeasure,
  a1cMeasure,
];

export const findMeasure = (documentType: DocumentType): Measure | null =>
  MEASURES.find((measure) => measure.code === documentType) ?? null;
