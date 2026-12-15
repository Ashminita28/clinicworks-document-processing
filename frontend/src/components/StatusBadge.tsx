import { STATUS_LABELS } from "../constants/documentConstants";
import type { DocumentStatus } from "../types";

export function StatusBadge({ status }: { status: DocumentStatus }) {
  return <span className={`badge ${status}`}>{STATUS_LABELS[status]}</span>;
}
