import { DEFAULT_BLOB_CONTAINER } from "../constants/appConstants";
import { DEFAULT_AI_PROVIDER } from "../constants/extractionConstants";
import { FunctionConfig } from "../types/config";
import { getBooleanEnv, getEnv, getRequiredEnv } from "../utils/envReader";

export const config: FunctionConfig = {
  storage: {
    connectionString: getRequiredEnv("STORAGE_CONNECTION_STRING"),
    container: getEnv("BLOB_CONTAINER", DEFAULT_BLOB_CONTAINER),
  },
  database: {
    url: getRequiredEnv("DATABASE_URL"),
    ssl: getBooleanEnv("DATABASE_SSL"),
  },
  ai: {
    provider: getEnv("AI_PROVIDER", DEFAULT_AI_PROVIDER),
    gemini: {
      get apiKey() {
        return getRequiredEnv("GEMINI_API_KEY");
      },
      get model() {
        return getRequiredEnv("GEMINI_MODEL");
      },
    },
  },
  ocr: {
    get endpoint() {
      return getRequiredEnv("DI_ENDPOINT");
    },
    get key() {
      return getRequiredEnv("DI_KEY");
    },
  },
};
