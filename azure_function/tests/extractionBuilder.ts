import { Extraction, Reading, ReadingContext } from "../src/types/extraction";

export const reading = (value: string, date: string | null = null, context: ReadingContext = "current"): Reading => ({
  value,
  date,
  context,
  sourceText: value,
});

export const extraction = (documentType: Extraction["documentType"], overrides: Partial<Extraction> = {}): Extraction => ({
  documentType,
  patientAge: 50,
  patientDob: null,
  readings: [],
  ...overrides,
});
