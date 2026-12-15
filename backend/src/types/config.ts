export interface StorageConfig {
  connectionString: string;
  container: string;
}

export interface DatabaseConfig {
  url: string;
  ssl: boolean;
}

export interface WorkflowConfig {
  triggerUrl: string;
  timeoutMs: number;
}

export interface AppConfig {
  port: number;
  storage: StorageConfig;
  database: DatabaseConfig;
  workflow: WorkflowConfig;
}
