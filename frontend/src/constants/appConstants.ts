export const API_ROUTES = {
  documents: "/api/documents",
  health: "/health",
} as const;

export const DOCUMENTS_POLL_MS = 5_000;
export const DOCUMENTS_ERROR_RETRY_MS = 10_000;
export const HEALTH_CHECK_MS = 30_000;

export const PROCESSED_BY_STORAGE_KEY = "processedBy";
export const EMPTY_VALUE = "—";
