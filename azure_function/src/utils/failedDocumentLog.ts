import { FAILED_DOCUMENT_EVENT, UNKNOWN_FAILURE_REASON } from "../constants/resultConstants";
import { SaveResultRequest } from "../types/result";

export const failedDocumentLog = ({ documentId, attempt, errorMessage }: SaveResultRequest): string => {
  const reason = errorMessage?.replace(/\s+/g, " ") ?? UNKNOWN_FAILURE_REASON;
  return `${FAILED_DOCUMENT_EVENT} documentId=${documentId} attempt=${attempt} reason=${reason}`;
};
