import fs from "node:fs";
import path from "node:path";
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

  const serveFrontend = (): void => {
    const candidates = [path.join(__dirname, "public"), path.resolve(__dirname, "../../frontend/dist")];
    const frontendDir = candidates.find((dir) => fs.existsSync(path.join(dir, "index.html")));

    if (!frontendDir) {
      console.warn("Frontend not found; serving the API only");
      return;
    }
    app.use(express.static(frontendDir));
  };

  app.disable("x-powered-by");
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.get(ROUTES.health, health.check);
  app.use(ROUTES.documents, documentRoutes(documents, uploadMiddleware()));
  app.use(ROUTES.api, errors.notFound);

  serveFrontend();

  app.use(errors.notFound);
  app.use(errors.handleError);

  return app;
};
