import { Router } from "express";
import { DocumentController } from "../controllers/documentController";
import { UploadMiddleware } from "../middlewares/uploadMiddleware";

export const documentRoutes = (controller: DocumentController, uploads: UploadMiddleware): Router => {
  const router = Router();

  router.post("/upload", uploads.singlePdf, controller.upload);
  router.get("/", controller.list);
  router.get("/:id", controller.getById);
  router.get("/:id/file", controller.getFile);
  router.post("/:id/retry", controller.retry);

  return router;
};
