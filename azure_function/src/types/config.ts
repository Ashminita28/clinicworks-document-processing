export interface StorageConfig {
  connectionString: string;
  container: string;
}

export interface FunctionConfig {
  storage: StorageConfig;
}
