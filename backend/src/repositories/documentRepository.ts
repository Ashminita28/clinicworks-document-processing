import { Database } from "../config/database";
import {
  IN_PROGRESS_STATUSES,
  MAX_ERROR_MESSAGE_LENGTH,
  MAX_LISTED_DOCUMENTS,
  RETRYABLE_STATUSES,
  STUCK_AFTER_MINUTES,
} from "../constants/documentConstants";
import { DocumentDetails, DocumentRecord, DocumentRow, DocumentStatus } from "../types/document";
import { toDocumentDetails, toDocumentRecord } from "../utils/documentMapper";

const COLUMNS = `
  id, blob_name, original_name, document_type, measure, classification, measure_date,
  processed_at, processed_by, status, confidence_score, error_message, text_source,
  retry_count, created_at, last_attempt_at`;

export const documentRepository = (database: Database) => {
  const create = async (blobName: string, originalName: string, processedBy: string): Promise<DocumentRecord> => {
    const { rows } = await database.query<DocumentRow>(
      `INSERT INTO documents (blob_name, original_name, processed_by)
       VALUES ($1, $2, $3)
       RETURNING ${COLUMNS}`,
      [blobName, originalName, processedBy],
    );
    return toDocumentRecord(rows[0]);
  };

  const findAll = async (status?: DocumentStatus): Promise<DocumentRecord[]> => {
    const { rows } = await database.query<DocumentRow>(
      `SELECT ${COLUMNS}
         FROM documents
        WHERE $1::text IS NULL OR status = $1
        ORDER BY id DESC
        LIMIT $2`,
      [status ?? null, MAX_LISTED_DOCUMENTS],
    );
    return rows.map(toDocumentRecord);
  };

  const findById = async (id: number): Promise<DocumentDetails | null> => {
    const { rows } = await database.query<DocumentRow>(
      `SELECT ${COLUMNS}, extraction_details FROM documents WHERE id = $1`,
      [id],
    );
    return rows.length > 0 ? toDocumentDetails(rows[0]) : null;
  };

  const markForRetry = async (id: number, processedBy?: string): Promise<DocumentRecord | null> => {
    const { rows } = await database.query<DocumentRow>(
      `UPDATE documents
          SET status = 'Pending',
              retry_count = retry_count + 1,
              error_message = NULL,
              processed_by = COALESCE($3, processed_by),
              last_attempt_at = now()
        WHERE id = $1
          AND (status = ANY($2::text[])
               OR (status = ANY($4::text[]) AND last_attempt_at <= now() - make_interval(mins => $5)))
        RETURNING ${COLUMNS}`,
      [id, RETRYABLE_STATUSES, processedBy ?? null, IN_PROGRESS_STATUSES, STUCK_AFTER_MINUTES],
    );
    return rows.length > 0 ? toDocumentRecord(rows[0]) : null;
  };

  const markFailed = async (id: number, attempt: number, message: string): Promise<void> => {
    await database.query(
      `UPDATE documents
          SET status = 'Failed', error_message = $3, processed_at = now()
        WHERE id = $1 AND retry_count = $2 AND status = 'Pending'`,
      [id, attempt, message.slice(0, MAX_ERROR_MESSAGE_LENGTH)],
    );
  };

  return {
    create,
    findAll,
    findById,
    markForRetry,
    markFailed,
  };
};

export type DocumentRepository = ReturnType<typeof documentRepository>;
