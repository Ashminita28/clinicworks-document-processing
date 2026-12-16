import { WorkflowConfig } from "../types/config";
import { WorkflowRequest } from "../types/document";

export const workflowService = (config: WorkflowConfig) => {
  const isConfigured = (): boolean => config.triggerUrl.length > 0;

  const start = async (request: WorkflowRequest): Promise<void> => {
    const response = await fetch(new URL(config.triggerUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(config.timeoutMs),
    });

    
    if (!response.ok) throw new Error(`Logic App trigger returned HTTP ${response.status}`);
  };

  return {
    isConfigured,
    start,
  };
};

export type WorkflowService = ReturnType<typeof workflowService>;
