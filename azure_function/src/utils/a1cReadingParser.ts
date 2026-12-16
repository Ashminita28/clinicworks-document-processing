import { A1C_FORMAT, A1C_RANGE } from "../constants/a1cConstants";
import { Reading } from "../types/extraction";
import { A1cReading } from "../types/measure";
import { isWithin } from "./numberUtils";

export const parseA1cReading = (reading: Reading, decisions: string[]): A1cReading | null => {
  const match = A1C_FORMAT.exec(reading.value.trim());
  if (!match || !isWithin(Number(match[1]), A1C_RANGE)) {
    decisions.push(`Rejected ${reading.value}: not a single value from ${A1C_RANGE.min} to ${A1C_RANGE.max}%`);
    return null;
  }
  return { text: match[1], percent: Number(match[1]), date: reading.date, context: reading.context };
};
