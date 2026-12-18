import { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { MAX_FILE_SIZE_MB } from "../constants/documentConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { HttpError } from "../types/httpError";

export const errorMiddleware = () => {
  const toHttpError = (err: unknown): HttpError => {
    if (err instanceof HttpError) return err;

    if (err instanceof MulterError) {
      const message = err.code === "LIMIT_FILE_SIZE" ? `File is larger than ${MAX_FILE_SIZE_MB} MB` : err.message;
      return new HttpError(HTTP_STATUS.BAD_REQUEST, message);
    }

    if (err instanceof SyntaxError && "body" in err) {
      return new HttpError(HTTP_STATUS.BAD_REQUEST, "Invalid JSON body");
    }

    return new HttpError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "Internal server error");
  };

  const notFound = (req: Request): void => {
    const [path] = req.originalUrl.split("?");
    throw new HttpError(HTTP_STATUS.NOT_FOUND, `Not found: ${req.method} ${path}`);
  };

  
  const handleError = (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    const { status, message } = toHttpError(err);
    if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) console.error(err);
    if (!res.headersSent) res.status(status).json({ error: message });
  };

  return {
    notFound,
    handleError,
  };
};
