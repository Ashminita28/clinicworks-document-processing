import { Pool, QueryResult } from "pg";
import {
  POOL_CONNECTION_TIMEOUT_MS,
  POOL_IDLE_TIMEOUT_MS,
  POOL_MAX_CONNECTIONS,
} from "../constants/databaseConstants";
import { DatabaseConfig } from "../types/config";

export const createDatabase = (config: DatabaseConfig) => {
  const pool = new Pool({
    connectionString: config.url,
    ssl: config.ssl ? { rejectUnauthorized: true } : undefined,
    max: POOL_MAX_CONNECTIONS,
    idleTimeoutMillis: POOL_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: POOL_CONNECTION_TIMEOUT_MS,
  });
  pool.on("error", (err) => console.error("PostgreSQL pool error:", err.message));

  const query = (sql: string, params: unknown[] = []): Promise<QueryResult> => pool.query(sql, params);

  return {
    query,
  };
};

export type Database = ReturnType<typeof createDatabase>;
