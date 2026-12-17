import { STUCK_AFTER_MINUTES } from "../constants/documentConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { DocumentRepository } from "../repositories/documentRepository";
import {
  DocumentDetails,
  DocumentFile,
  DocumentRecord,
  DocumentStatus,
  SubmitResult,
  UploadedFile,
} from "../types/document";
import { HttpError } from "../types/httpError";
import { BlobService } from "./blobService";
import { WorkflowService } from "./workflowService";

export const documentService = (repository: DocumentRepository, blobs: BlobService, workflow: WorkflowService) => {
  const createRecord = async (blobName: string, originalName: string, processedBy: string): Promise<DocumentRecord> => {
    try {
      return await repository.create(blobName, originalName, processedBy);
    } catch (err) {
      await blobs.remove(blobName).catch(() => undefined);
      throw err;
    }
  };

  const startWorkflow = async (document: DocumentRecord): Promise<SubmitResult> => {
    const { id, blobName, retryCount } = document;

    if (!workflow.isConfigured()) {
      console.warn(`LOGIC_APP_TRIGGER_URL is not set: document ${id} stays Pending`);
      return { document, workflowStarted: false };
    }

    try {
      await workflow.start({ documentId: id, blobName, attempt: retryCount });
      console.info(`Workflow started for document ${id} (attempt ${retryCount})`);
      return { document, workflowStarted: true };
    } catch (err) {
      const errorMessage = `Could not start processing workflow: ${(err as Error).message}`;
      console.error(`Document ${id}: ${errorMessage}`);
      await repository.markFailed(id, retryCount, errorMessage);
      return { document: { ...document, status: "Failed", errorMessage }, workflowStarted: false };
    }
  };

  const submit = async (file: UploadedFile, processedBy: string): Promise<SubmitResult> => {
    const blobName = await blobs.upload(file);
    const document = await createRecord(blobName, file.originalname, processedBy);
    return startWorkflow(document);
  };

  const list = (status?: DocumentStatus): Promise<DocumentRecord[]> => repository.findAll(status);

  const getById = async (id: number): Promise<DocumentDetails> => {
    const document = await repository.findById(id);
    if (!document) throw new HttpError(HTTP_STATUS.NOT_FOUND, `Document ${id} not found`);
    return document;
  };

  const getFile = async (id: number): Promise<DocumentFile> => {
    const { blobName, originalName } = await getById(id);
    return { originalName, stream: await blobs.download(blobName) };
  };

  const retry = async (id: number, processedBy?: string): Promise<SubmitResult> => {
    const document = await repository.markForRetry(id, processedBy);
    if (!document) {
      const existing = await getById(id);
      throw new HttpError(
        HTTP_STATUS.CONFLICT,
        `Document ${id} is still ${existing.status}; it can be retried ${STUCK_AFTER_MINUTES} minutes after it started`,
      );
    }
    return startWorkflow(document);
  };

  return {
    submit,
    list,
    getById,
    getFile,
    retry,
  };
};

export type DocumentService = ReturnType<typeof documentService>;
