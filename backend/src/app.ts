import express, { Express } from "express";
import { Database } from "./config/database";
import { JSON_BODY_LIMIT, ROUTES } from "./constants/serverConstants";
import { documentController } from "./controllers/documentController";
import { healthController } from "./controllers/healthController";
import { errorMiddleware } from "./middlewares/errorMiddleware";
import { uploadMiddleware } from "./middlewares/uploadMiddleware";
import { documentRepository } from "./repositories/documentRepository";
import { documentRoutes } from "./routes/documentRoutes";
import { blobService } from "./services/blobService";
import { documentService } from "./services/documentService";
import { workflowService } from "./services/workflowService";
import { AppConfig } from "./types/config";

export const createApp = (config: AppConfig, database: Database): Express => {
  const app = express();

  const repository = documentRepository(database);
  const blobs = blobService(config.storage);
  const workflow = workflowService(config.workflow);
  const documents = documentController(documentService(repository, blobs, workflow));
  const health = healthController(database);
  const errors = errorMiddleware();

  app.disable("x-powered-by");
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.get(ROUTES.health, health.check);
  app.use(ROUTES.documents, documentRoutes(documents, uploadMiddleware()));

  app.use(errors.notFound);
  app.use(errors.handleError);

  return app;
};
