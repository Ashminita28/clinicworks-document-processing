import { ApiError } from "@google/genai";

export const toReadableError = (err: unknown): unknown => {
  if (!(err instanceof ApiError)) return err;
  const reason = /"message":\s*"([^"]+)"/.exec(err.message)?.[1] ?? err.message;
  return new Error(`Gemini returned HTTP ${err.status}: ${reason}`, { cause: err });
};
