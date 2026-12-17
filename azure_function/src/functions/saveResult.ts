import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { createDatabase } from "../config/database";
import { config } from "../config/env";
import { ROUTES } from "../constants/appConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { FAILED_DOCUMENT_EVENT } from "../constants/resultConstants";
import { resultRepository } from "../repositories/resultRepository";
import { ResultService, resultService } from "../services/resultService";
import { SaveResultRequest } from "../types/result";
import { errorResponse, noContentResponse, okResponse } from "../utils/responseBuilder";
import { parseSaveResultRequest } from "../utils/saveResultValidator";
import { isValidationError, validationError } from "../utils/validationError";

export const saveResultFunction = (results: ResultService) => {
  const readRequest = async (request: HttpRequest): Promise<SaveResultRequest> => {
    const body = await request.json().catch(() => {
      throw validationError("Request body must be valid JSON");
    });
    return parseSaveResultRequest(body);
  };

  const handler = async (request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    try {
      const result = await readRequest(request);
      const { documentId, attempt, status } = result;
      const outcome = await results.save(result);

      if (outcome === "notFound") {
        return errorResponse(HTTP_STATUS.NOT_FOUND, `Document ${documentId} not found`);
      }
      if (outcome === "stale") {
        context.warn(`Ignored stale result: documentId=${documentId} attempt=${attempt} status=${status}`);
        return okResponse({ updated: false });
      }

      context.log(`Result saved: documentId=${documentId} attempt=${attempt} status=${status}`);
      if (status === "Failed") {
        context.error(`${FAILED_DOCUMENT_EVENT}: documentId=${documentId} attempt=${attempt}`);
      }
      return noContentResponse();
    } catch (err) {
      if (isValidationError(err)) return errorResponse(HTTP_STATUS.BAD_REQUEST, err.message);
      context.error("saveResult failed:", (err as Error).message);
      return errorResponse(HTTP_STATUS.INTERNAL_SERVER_ERROR, "Could not save result");
    }
  };

  return {
    handler,
  };
};

const database = createDatabase(config.database);

app.http("saveResult", {
  methods: ["POST"],
  authLevel: "function",
  route: ROUTES.saveResult,
  handler: saveResultFunction(resultService(resultRepository(database))).handler,
});
