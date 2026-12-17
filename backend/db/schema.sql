

BEGIN;

CREATE TABLE IF NOT EXISTS documents (
  id                 INTEGER      GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  blob_name          TEXT         NOT NULL UNIQUE,
  original_name      TEXT         NOT NULL,
  document_type      TEXT         CHECK (document_type IN ('BP', 'A1C', 'Unknown')),
  measure            TEXT,                        
  classification     TEXT,                       
  measure_date       DATE,
  processed_at       TIMESTAMPTZ,
  processed_by       TEXT         NOT NULL DEFAULT 'User',
  status             TEXT         NOT NULL DEFAULT 'Pending'
                     CHECK (status IN ('Pending', 'Processing', 'Success', 'NeedsReview', 'Failed')),
  confidence_score   NUMERIC(3,2) CHECK (confidence_score BETWEEN 0 AND 1),
  error_message      TEXT,                        
  text_source        TEXT         CHECK (text_source IN ('text', 'ocr')),
  extraction_details JSONB,                      
  retry_count        INTEGER      NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT now(),
  last_attempt_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Adds the column to a table created before it existed.
ALTER TABLE documents ADD COLUMN IF NOT EXISTS last_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now();


CREATE INDEX IF NOT EXISTS idx_documents_status     ON documents (status);

CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents (created_at DESC);

COMMENT ON TABLE  documents                    IS 'One row per uploaded clinical document and its processing result';
COMMENT ON COLUMN documents.id                 IS 'Document ID shown on the dashboard';
COMMENT ON COLUMN documents.blob_name          IS 'Blob name in the documents container';
COMMENT ON COLUMN documents.original_name      IS 'File name as uploaded by the user';
COMMENT ON COLUMN documents.document_type      IS 'BP, A1C or Unknown';
COMMENT ON COLUMN documents.measure            IS 'Selected reading, e.g. 138/88 or 7.4%';
COMMENT ON COLUMN documents.classification     IS 'A1C only: Normal, Prediabetes or Diabetes';
COMMENT ON COLUMN documents.measure_date       IS 'Date of the selected reading';
COMMENT ON COLUMN documents.processed_at       IS 'When processing finished';
COMMENT ON COLUMN documents.processed_by       IS 'Who uploaded or processed the document';
COMMENT ON COLUMN documents.status             IS 'Pending, Processing, Success, NeedsReview or Failed';
COMMENT ON COLUMN documents.confidence_score   IS 'Computed confidence from 0.00 to 1.00';
COMMENT ON COLUMN documents.error_message      IS 'Failure detail or reason for review';
COMMENT ON COLUMN documents.text_source        IS 'text (selectable PDF text) or ocr (Document Intelligence)';
COMMENT ON COLUMN documents.extraction_details IS 'All candidate readings, rule decisions and score breakdown';
COMMENT ON COLUMN documents.retry_count        IS 'Times the document was retried; also the attempt number used by the stale-run guard';
COMMENT ON COLUMN documents.created_at         IS 'When the row was created (upload time)';
COMMENT ON COLUMN documents.last_attempt_at    IS 'When the current attempt started (upload or retry); used to find stuck documents';

COMMIT;



