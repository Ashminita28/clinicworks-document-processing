export const DEFAULT_PORT = 3000;
export const DEFAULT_BLOB_CONTAINER = "documents";
export const DEFAULT_WORKFLOW_TIMEOUT_MS = 15_000;

export const JSON_BODY_LIMIT = "100kb";
export const SHUTDOWN_TIMEOUT_MS = 10_000;

export const ROUTES = {
  health: "/health",
  api: "/api",
  documents: "/api/documents",
} as const;
