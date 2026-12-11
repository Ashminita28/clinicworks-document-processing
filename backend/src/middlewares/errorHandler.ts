import { NextFunction, Request, Response } from "express";
import { HttpError } from "../types/httpError";


export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  console.error(err);
  const status = err instanceof HttpError ? err.status : 500;
  const message = err instanceof Error && err.message ? err.message : "Internal server error";
  res.status(status).json({ error: message });
}
