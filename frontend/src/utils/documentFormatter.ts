import { EMPTY_VALUE } from "../constants/appConstants";
import type { DocumentRecord } from "../types";

const pad = (value: number): string => String(value).padStart(2, "0");

export const formatDate = (value: string | null): string => {
  if (!value) return EMPTY_VALUE;
  const [year, month, day] = value.split("-");
  return `${month}/${day}/${year}`;
};

export const formatDateTime = (value: string | null): string => {
  if (!value) return EMPTY_VALUE;
  const date = new Date(value);
  const day = [pad(date.getMonth() + 1), pad(date.getDate()), date.getFullYear()].join("/");
  const time = [pad(date.getHours()), pad(date.getMinutes())].join(":");
  return `${day} ${time}`;
};

export const formatMeasure = ({ measure, classification }: Pick<DocumentRecord, "measure" | "classification">): string => {
  if (!measure) return EMPTY_VALUE;
  return classification && !measure.includes(classification) ? `${measure} (${classification})` : measure;
};

export const formatConfidence = (score: number | null): string =>
  score === null ? EMPTY_VALUE : `${Math.round(score * 100)}%`;
