export const REVIEW_REASONS = {
  noText: "No readable text found in the document",
  unknownType: "Document type is not BP or A1C",
  under18: "Patient under 18",
  noCurrentBp: "No current blood pressure reading found",
  noValidBp: "No valid blood pressure reading found",
  noA1cResult: "No HbA1c patient result found",
  noValidA1c: "No valid HbA1c value found",
} as const;
