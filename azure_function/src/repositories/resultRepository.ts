import { Database } from "../config/database";
import { SaveResultRequest } from "../types/result";

export const resultRepository = (database: Database) => {
  const update = async (result: SaveResultRequest): Promise<boolean> => {
    const { rowCount } = await database.query(
      `UPDATE documents
          SET status = $3,
              document_type = $4,
              measure = $5,
              classification = $6,
              measure_date = $7,
              confidence_score = $8,
              text_source = $9,
              error_message = $10,
              extraction_details = $11,
              processed_at = CASE WHEN $3 = 'Processing' THEN NULL ELSE now() END
        WHERE id = $1 AND retry_count = $2`,
      [
        result.documentId,
        result.attempt,
        result.status,
        result.documentType,
        result.measure,
        result.classification,
        result.measureDate,
        result.confidence,
        result.textSource,
        result.errorMessage,
        result.details === null ? null : JSON.stringify(result.details),
      ],
    );
    return rowCount > 0;
  };

  const exists = async (documentId: number): Promise<boolean> => {
    const { rowCount } = await database.query("SELECT 1 FROM documents WHERE id = $1", [documentId]);
    return rowCount > 0;
  };

  return {
    update,
    exists,
  };
};

export type ResultRepository = ReturnType<typeof resultRepository>;
