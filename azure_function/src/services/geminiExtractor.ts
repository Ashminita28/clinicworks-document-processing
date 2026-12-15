import { ApiError, GoogleGenAI, Schema, Type } from "@google/genai";
import {
  AI_MAX_ATTEMPTS,
  AI_TEMPERATURE,
  AI_TIMEOUT_MS,
  EXTRACTION_PROMPT,
  READING_CONTEXTS,
} from "../constants/extractionConstants";
import { DOCUMENT_TYPES } from "../constants/resultConstants";
import { GeminiConfig } from "../types/config";
import { Extraction } from "../types/extraction";
import { parseExtraction } from "../utils/extractionValidator";
import { AiExtractor } from "./aiExtractor";

const RESPONSE_SCHEMA: Schema = {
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


const toReadableError = (err: unknown): unknown => {
  if (!(err instanceof ApiError)) return err;
  const reason = /"message":\s*"([^"]+)"/.exec(err.message)?.[1] ?? err.message;
  return new Error(`Gemini returned HTTP ${err.status}: ${reason}`, { cause: err });
};

export const geminiExtractor = (config: GeminiConfig): AiExtractor => {
  const extract = async (text: string): Promise<Extraction> => {
    const client = new GoogleGenAI({ apiKey: config.apiKey });
    const response = await client.models
      .generateContent({
        model: config.model,
        contents: `Document text:\n\n${text}`,
        config: {
          systemInstruction: EXTRACTION_PROMPT,
          temperature: AI_TEMPERATURE,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          httpOptions: { timeout: AI_TIMEOUT_MS, retryOptions: { attempts: AI_MAX_ATTEMPTS } },
        },
      })
      .catch((err) => {
        throw toReadableError(err);
      });

    if (!response.text) {
      const reason = response.promptFeedback?.blockReason ?? response.candidates?.[0]?.finishReason ?? "unknown";
      throw new Error(`Gemini returned no content (reason: ${reason})`);
    }
    return parseExtraction(response.text, text);
  };

  return {
    extract,
  };
};
