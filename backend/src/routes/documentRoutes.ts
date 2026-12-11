import { Router } from "express";
import multer from "multer";
import * as controller from "../controllers/documentController";
import { HttpError } from "../types/httpError";

const MAX_FILE_SIZE = 10 * 1024 * 1024; 

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) =>
    file.mimetype === "application/pdf"
      ? cb(null, true)
      : cb(new HttpError(400, "Only PDF files are allowed")),
});

const router = Router();
router.post("/upload", upload.single("file"), controller.upload);
router.get("/", controller.list);

export default router;
