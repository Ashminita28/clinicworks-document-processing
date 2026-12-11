import { NextFunction, Request, Response } from "express";
import * as blobService from "../services/blobService";

export async function upload(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }
    const result = await blobService.uploadDocument(req.file.buffer, req.file.originalname, req.file.mimetype);
    res.status(201).json({ message: "Uploaded", ...result });
  } catch (err) {
    next(err);
  }
}

export async function list(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(await blobService.listDocuments());
  } catch (err) {
    next(err);
  }
}
