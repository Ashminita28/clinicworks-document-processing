import { NextFunction, Request, Response } from "express";
import { DEFAULT_PROCESSED_BY, PDF_MIME_TYPE, UPLOAD_FIELD_NAME } from "../constants/documentConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { DocumentService } from "../services/documentService";
import { HttpError } from "../types/httpError";
import { toHeaderName } from "../utils/fileNameUtils";
import { parseId, parseProcessedBy, parseStatus } from "../utils/requestValidator";

export const documentController = (service: DocumentService) => {
  const upload = async (req: Request, res: Response): Promise<void> => {
    if (!req.file) {
      throw new HttpError(HTTP_STATUS.BAD_REQUEST, `No file uploaded (form field '${UPLOAD_FIELD_NAME}')`);
    }
    const processedBy = parseProcessedBy(req.body?.processedBy) ?? DEFAULT_PROCESSED_BY;

    const { document, workflowStarted } = await service.submit(req.file, processedBy);
    res.status(HTTP_STATUS.CREATED).json({
      documentId: document.id,
      status: document.status,
      workflowStarted,
      document,
    });
  };

  const list = async (req: Request, res: Response): Promise<void> => {
    const status = parseStatus(req.query.status);
    res.json(await service.list(status));
  };

  const getById = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.id);
    res.json(await service.getById(id));
  };

  const getFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const id = parseId(req.params.id);
    const { originalName, stream } = await service.getFile(id);

    res.setHeader("Content-Type", PDF_MIME_TYPE);
    res.setHeader("Content-Disposition", `inline; filename="${toHeaderName(originalName)}"`);
    stream.on("error", next);
    stream.pipe(res);
  };

  const retry = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.id);
    const processedBy = parseProcessedBy(req.body?.processedBy);

    const { document, workflowStarted } = await service.retry(id, processedBy);
    res.status(HTTP_STATUS.ACCEPTED).json({
      documentId: document.id,
      status: document.status,
      attempt: document.retryCount,
      workflowStarted,
      document,
    });
  };

  return {
    upload,
    list,
    getById,
    getFile,
    retry,
  };
};

export type DocumentController = ReturnType<typeof documentController>;
