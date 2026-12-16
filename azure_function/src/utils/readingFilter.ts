import { Reading, ReadingContext } from "../types/extraction";

export const excludeContexts = (readings: Reading[], excluded: ReadingContext[], decisions: string[]): Reading[] =>
  readings.filter((reading) => {
    const isExcluded = excluded.includes(reading.context);
    if (isExcluded) decisions.push(`Skipped ${reading.value}: context is ${reading.context}`);
    return !isExcluded;
  });
