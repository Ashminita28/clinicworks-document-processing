import { Pool, QueryConfig, QueryResult, QueryResultRow, types } from "pg";
import {
  HEALTH_QUERY_TIMEOUT_MS,
  PG_DATE_TYPE,
  PG_NUMERIC_TYPE,
  POOL_CONNECTION_TIMEOUT_MS,
  POOL_IDLE_TIMEOUT_MS,
  POOL_MAX_CONNECTIONS,
} from "../constants/databaseConstants";
import { DatabaseConfig } from "../types/config";

export const createDatabase = (config: DatabaseConfig) => {
  types.setTypeParser(PG_DATE_TYPE, (value) => value);
  types.setTypeParser(PG_NUMERIC_TYPE, (value) => parseFloat(value));

  const pool = new Pool({
    connectionString: config.url,
    ssl: config.ssl ? { rejectUnauthorized: true } : undefined,
    max: POOL_MAX_CONNECTIONS,
    idleTimeoutMillis: POOL_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: POOL_CONNECTION_TIMEOUT_MS,
  });
  pool.on("error", (err) => console.error("PostgreSQL pool error:", err.message));

  const query = <T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<QueryResult<T>> =>
    pool.query<T>(sql, params);

  const isHealthy = async (): Promise<boolean> => {
    try {
      await pool.query({ text: "SELECT 1", query_timeout: HEALTH_QUERY_TIMEOUT_MS } as QueryConfig);
      return true;
    } catch (err) {
      console.error("Database health check failed:", (err as Error).message);
      return false;
    }
  };

  const close = (): Promise<void> => pool.end();

  return {
    query,
    isHealthy,
    close,
  };
};

export type Database = ReturnType<typeof createDatabase>;
