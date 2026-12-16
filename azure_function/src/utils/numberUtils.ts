import { NumberRange } from "../types/measure";

export const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

export const isWithin = (value: number, { min, max }: NumberRange): boolean => value >= min && value <= max;
