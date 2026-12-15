import "dotenv/config";
import { DEFAULT_BLOB_CONTAINER, DEFAULT_PORT, DEFAULT_WORKFLOW_TIMEOUT_MS } from "../constants/serverConstants";
import { AppConfig } from "../types/config";
import { getBooleanEnv, getEnv, getNumberEnv, getRequiredEnv } from "../utils/envReader";

const config: AppConfig = {
  port: getNumberEnv("PORT", DEFAULT_PORT),
  storage: {
    connectionString: getRequiredEnv("STORAGE_CONNECTION_STRING"),
    container: getEnv("BLOB_CONTAINER", DEFAULT_BLOB_CONTAINER),
  },
  database: {
    url: getRequiredEnv("DATABASE_URL"),
    ssl: getBooleanEnv("DATABASE_SSL"),
  },
  workflow: {
    triggerUrl: getEnv("LOGIC_APP_TRIGGER_URL"),
    timeoutMs: getNumberEnv("LOGIC_APP_TIMEOUT_MS", DEFAULT_WORKFLOW_TIMEOUT_MS),
  },
};

export default config;
