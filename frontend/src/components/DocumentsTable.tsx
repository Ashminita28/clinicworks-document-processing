import { useState } from "react";
import { documentApi } from "../api/documentApi";
import { STATUS_FILTERS, STATUS_LABELS, TABLE_COLUMNS } from "../constants/documentConstants";
import { useDocuments } from "../hooks/useDocuments";
import type { DocumentStatus, Message } from "../types";
import { errorMessage, retriedMessage } from "../utils/messageBuilder";
import { DocumentRow } from "./DocumentRow";
import { MessageBanner } from "./MessageBanner";

interface Props {
  processedBy: string;
  reloadKey: number;
}

export function DocumentsTable({ processedBy, reloadKey }: Props) {
  const [filter, setFilter] = useState<DocumentStatus | "">("");
  const [retryingId, setRetryingId] = useState<number | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const { documents, loading, error, lastUpdated, refresh } = useDocuments(filter, reloadKey);

  async function handleRetry(id: number) {
    setRetryingId(id);
    try {
      setMessage(retriedMessage(await documentApi.retry(id, processedBy.trim())));
    } catch (err) {
      setMessage(errorMessage("Retry failed", err));
    } finally {
      setRetryingId(null);
      await refresh();
    }
  }

  const listError: Message | null = error ? { text: `Could not load documents: ${error}`, kind: "error" } : null;

  return (
    <section className="card">
      <div className="table-head">
        <h2>Processed Documents</h2>
        <div className="controls">
          <label>
            Status
            <select value={filter} onChange={(e) => setFilter(e.target.value as DocumentStatus | "")}>
              <option value="">All</option>
              {STATUS_FILTERS.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="secondary" onClick={refresh}>
            Refresh
          </button>
        </div>
      </div>

      <MessageBanner message={listError ?? message} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {TABLE_COLUMNS.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <DocumentRow key={doc.id} doc={doc} retrying={retryingId === doc.id} onRetry={handleRetry} />
            ))}
          </tbody>
        </table>
      </div>

      {!loading && documents.length === 0 && !error && (
        <p className="empty">{filter ? "No documents with this status." : "No documents yet. Upload one above."}</p>
      )}
      {loading && documents.length === 0 && <p className="empty">Loading…</p>}
      {lastUpdated && <p className="hint">Last updated {lastUpdated.toLocaleTimeString()}</p>}
    </section>
  );
}
