export interface StorageConfig {
  connectionString: string;
  container: string;
}

export interface DatabaseConfig {
  url: string;
  ssl: boolean;
}

export interface FunctionConfig {
  storage: StorageConfig;
  database: DatabaseConfig;
}
