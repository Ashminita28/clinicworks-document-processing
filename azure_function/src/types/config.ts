export interface StorageConfig {
  connectionString: string;
  container: string;
}

export interface DatabaseConfig {
  url: string;
  ssl: boolean;
}

export interface GeminiConfig {
  readonly apiKey: string;
  readonly model: string;
}

export interface AiConfig {
  provider: string;
  gemini: GeminiConfig;
}

export interface OcrConfig {
  readonly endpoint: string;
  readonly key: string;
}

export interface FunctionConfig {
  storage: StorageConfig;
  database: DatabaseConfig;
  ai: AiConfig;
  ocr: OcrConfig;
}
