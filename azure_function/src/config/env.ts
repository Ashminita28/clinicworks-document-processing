import { DEFAULT_BLOB_CONTAINER } from "../constants/appConstants";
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
};
