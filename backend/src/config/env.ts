import "dotenv/config";

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing environment variable: ${key}`);
  return value;
}

export interface AppConfig {
  port: number;
  storage: {
    connectionString: string;
    container: string;
  };
}

const config: AppConfig = {
  port: Number(process.env.PORT) || 3000,
  storage: {
    connectionString: requireEnv("STORAGE_CONNECTION_STRING"),
    container: process.env.BLOB_CONTAINER || "documents",
  },
};

export default config;
