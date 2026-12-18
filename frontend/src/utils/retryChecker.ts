import type { DocumentRecord } from "../types";

export const canRetry = ({ retryAvailableAt }: Pick<DocumentRecord, "retryAvailableAt">, now = Date.now()): boolean =>
  retryAvailableAt === null || Date.parse(retryAvailableAt) <= now;
