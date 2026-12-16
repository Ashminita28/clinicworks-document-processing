import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { MAX_FILE_SIZE_BYTES, PDF_MIME_TYPE, UPLOAD_FIELD_NAME } from "../constants/documentConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { HttpError } from "../types/httpError";

export const uploadMiddleware = () => {
  const acceptPdfOnly = (_req: Request, file: Express.Multer.File, callback: FileFilterCallback): void => {
    if (file.mimetype === PDF_MIME_TYPE) {
      callback(null, true);
      return;
    }
    callback(new HttpError(HTTP_STATUS.BAD_REQUEST, "Only PDF files are allowed"));
  };

  const uploader = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
    fileFilter: acceptPdfOnly,
  });

  const singlePdf = uploader.single(UPLOAD_FIELD_NAME);

  return {
    singlePdf,
  };
};

export type UploadMiddleware = ReturnType<typeof uploadMiddleware>;
