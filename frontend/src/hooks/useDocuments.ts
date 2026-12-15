import { useCallback, useEffect, useRef, useState } from "react";
import { documentApi } from "../api/documentApi";
import { DOCUMENTS_ERROR_RETRY_MS, DOCUMENTS_POLL_MS } from "../constants/appConstants";
import { IN_PROGRESS_STATUSES } from "../constants/documentConstants";
import type { DocumentRecord, DocumentStatus } from "../types";

export function useDocuments(status: DocumentStatus | "", reloadKey = 0) {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const timer = useRef<number | undefined>(undefined);
  const latestRequestId = useRef(0);

  const refresh = useCallback(async () => {
    window.clearTimeout(timer.current);
    const id = ++latestRequestId.current;
    try {
      const docs = await documentApi.list(status || undefined);
      if (id !== latestRequestId.current) return;
      setDocuments(docs);
      setError(null);
      setLastUpdated(new Date());
      if (docs.some((d) => IN_PROGRESS_STATUSES.includes(d.status))) {
        timer.current = window.setTimeout(refresh, DOCUMENTS_POLL_MS);
      }
    } catch (err) {
      if (id !== latestRequestId.current) return;
      setError((err as Error).message);
      timer.current = window.setTimeout(refresh, DOCUMENTS_ERROR_RETRY_MS);
    } finally {
      if (id === latestRequestId.current) setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    setLoading(true);
    refresh();
    return () => {
      window.clearTimeout(timer.current);
      latestRequestId.current++;
    };
  }, [refresh, reloadKey]);

  return { documents, loading, error, lastUpdated, refresh };
}
