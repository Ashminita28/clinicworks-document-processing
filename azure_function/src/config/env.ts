import { DEFAULT_BLOB_CONTAINER } from "../constants/appConstants";
import { FunctionConfig } from "../types/config";
import { getEnv, getRequiredEnv } from "../utils/envReader";

export const config: FunctionConfig = {
  storage: {
    connectionString: getRequiredEnv("STORAGE_CONNECTION_STRING"),
    container: getEnv("BLOB_CONTAINER", DEFAULT_BLOB_CONTAINER),
  },
};
