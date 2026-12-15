import type { Message, SubmitResponse } from "../types";

export const errorMessage = (action: string, err: unknown): Message => ({
  text: `${action}: ${(err as Error).message}`,
  kind: "error",
});

export const uploadedMessage = ({ documentId, status, workflowStarted }: SubmitResponse): Message => {
  if (status === "Failed") {
    return { text: `Document ${documentId} uploaded, but processing could not start. Use Retry.`, kind: "error" };
  }
  if (!workflowStarted) {
    return {
      text: `Document ${documentId} uploaded. The processing workflow is not configured, so it stays Pending.`,
      kind: "warn",
    };
  }
  return { text: `Document ${documentId} uploaded and submitted for processing.`, kind: "ok" };
};

export const retriedMessage = ({ documentId, status, workflowStarted, attempt }: SubmitResponse): Message => {
  if (status === "Failed") {
    return { text: `Retry of document ${documentId} could not start processing.`, kind: "error" };
  }
  if (!workflowStarted) {
    return {
      text: `Document ${documentId} reset to Pending, but the processing workflow is not configured.`,
      kind: "warn",
    };
  }
  return { text: `Document ${documentId} resubmitted for processing (attempt ${attempt}).`, kind: "ok" };
};
