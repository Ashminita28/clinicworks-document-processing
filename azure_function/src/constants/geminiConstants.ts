import { Schema, Type } from "@google/genai";
import { READING_CONTEXTS } from "./extractionConstants";
import { DOCUMENT_TYPES } from "./resultConstants";

export const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    documentType: { type: Type.STRING, enum: DOCUMENT_TYPES },
    patientAge: { type: Type.NUMBER, nullable: true },
    patientDobText: { type: Type.STRING, nullable: true, description: "As written" },
    patientDob: { type: Type.STRING, nullable: true, description: "YYYY-MM-DD" },
    readings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          value: { type: Type.STRING },
          dateText: { type: Type.STRING, nullable: true, description: "As written" },
          date: { type: Type.STRING, nullable: true, description: "YYYY-MM-DD" },
          context: { type: Type.STRING, enum: READING_CONTEXTS },
          sourceText: { type: Type.STRING },
        },
        required: ["value", "dateText", "date", "context", "sourceText"],
      },
    },
  },
  required: ["documentType", "patientAge", "patientDobText", "patientDob", "readings"],
};
