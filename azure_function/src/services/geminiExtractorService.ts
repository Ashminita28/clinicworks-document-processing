import { GoogleGenAI } from "@google/genai";
import {
  AI_MAX_ATTEMPTS,
  AI_TEMPERATURE,
  AI_TIMEOUT_MS,
  EXTRACTION_PROMPT,
} from "../constants/extractionConstants";
import { RESPONSE_SCHEMA } from "../constants/geminiConstants";
import { GeminiConfig } from "../types/config";
import { AiExtractor, Extraction } from "../types/extraction";
import { parseExtraction } from "../utils/extractionValidator";
import { toReadableError } from "../utils/geminiErrorReader";

export const geminiExtractorService = (config: GeminiConfig): AiExtractor => {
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
