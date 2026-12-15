import { API_ROUTES } from "../constants/appConstants";
import type { DocumentRecord, DocumentStatus, HealthResponse, SubmitResponse } from "../types";

const createDocumentApi = () => {
  const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
    const response = await fetch(path, init);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || `Request failed (HTTP ${response.status})`);
    return body as T;
  };

  const list = (status?: DocumentStatus): Promise<DocumentRecord[]> => {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return request<DocumentRecord[]>(`${API_ROUTES.documents}${query}`);
  };

  const upload = (file: File, processedBy: string): Promise<SubmitResponse> => {
    const form = new FormData();
    form.append("file", file);
    if (processedBy) form.append("processedBy", processedBy);
    return request<SubmitResponse>(`${API_ROUTES.documents}/upload`, { method: "POST", body: form });
  };

  const retry = (id: number, processedBy: string): Promise<SubmitResponse> =>
    request<SubmitResponse>(`${API_ROUTES.documents}/${id}/retry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(processedBy ? { processedBy } : {}),
    });

  const fileUrl = (id: number): string => `${API_ROUTES.documents}/${id}/file`;

  const health = async (): Promise<HealthResponse> => {
    const response = await fetch(API_ROUTES.health);
    return response.json();
  };

  return {
    list,
    upload,
    retry,
    fileUrl,
    health,
  };
};

export const documentApi = createDocumentApi();
