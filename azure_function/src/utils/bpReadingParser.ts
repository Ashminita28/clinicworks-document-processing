import { BP_FORMAT, DIASTOLIC_RANGE, SYSTOLIC_RANGE } from "../constants/bpConstants";
import { Reading } from "../types/extraction";
import { BpReading } from "../types/measure";
import { isWithin } from "./numberUtils";

export const formatBp = ({ systolic, diastolic }: BpReading): string => `${systolic}/${diastolic}`;

export const sumBp = ({ systolic, diastolic }: BpReading): number => systolic + diastolic;

export const parseBpReading = (reading: Reading, decisions: string[]): BpReading | null => {
  const reject = (problem: string): null => {
    decisions.push(`Rejected ${reading.value}: ${problem}`);
    return null;
  };

  const match = BP_FORMAT.exec(reading.value.trim());
  if (!match) return reject("systolic and diastolic are both required");

  const [systolic, diastolic] = [Number(match[1]), Number(match[2])];
  if (systolic <= diastolic) return reject("systolic must be higher than diastolic");
  if (!isWithin(systolic, SYSTOLIC_RANGE)) return reject("systolic is out of range");
  if (!isWithin(diastolic, DIASTOLIC_RANGE)) return reject("diastolic is out of range");
  return { systolic, diastolic, date: reading.date, context: reading.context };
};
