import { documentApi } from "../api/documentApi";
import { EMPTY_VALUE } from "../constants/appConstants";
import { IN_PROGRESS_STATUSES } from "../constants/documentConstants";
import type { DocumentRecord } from "../types";
import { formatConfidence, formatDate, formatDateTime, formatMeasure } from "../utils/documentFormatter";
import { canRetry } from "../utils/retryChecker";
import { StatusBadge } from "./StatusBadge";

interface Props {
  doc: DocumentRecord;
  retrying: boolean;
  onRetry: (id: number) => void;
}

export function DocumentRow({ doc, retrying, onRetry }: Props) {
  const retryable = canRetry(doc);
  const stuck = retryable && IN_PROGRESS_STATUSES.includes(doc.status);
  const retryTitle = stuck
    ? "Processing seems stuck. Send this document through the workflow again"
    : "Send this document through the workflow again";

  return (
    <tr>
      <td className="num">{doc.id}</td>
      <td className="file">
        <a href={documentApi.fileUrl(doc.id)} target="_blank" rel="noopener noreferrer" title={`Open ${doc.originalName}`}>
          {doc.originalName}
        </a>
      </td>
      <td className={doc.documentType ? "" : "muted"}>{doc.documentType ?? EMPTY_VALUE}</td>
      <td className={doc.measure ? "" : "muted"}>{formatMeasure(doc)}</td>
      <td className={doc.measureDate ? "num" : "muted"}>{formatDate(doc.measureDate)}</td>
      <td className={doc.processedAt ? "num" : "muted"}>{formatDateTime(doc.processedAt)}</td>
      <td>{doc.processedBy}</td>
      <td>
        <StatusBadge status={doc.status} />
        {doc.retryCount > 0 && <span className="muted"> · retry {doc.retryCount}</span>}
        {doc.errorMessage && <div className="reason">{doc.errorMessage}</div>}
      </td>
      <td className="num">{formatConfidence(doc.confidenceScore)}</td>
      <td>
        <button
          type="button"
          className="secondary small"
          disabled={!retryable || retrying}
          title={retryable ? retryTitle : "Processing in progress"}
          onClick={() => onRetry(doc.id)}
        >
          {retrying ? "Retrying…" : "Retry"}
        </button>
      </td>
    </tr>
  );
}
