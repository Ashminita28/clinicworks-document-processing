import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { config } from "../config/env";
import { ROUTES } from "../constants/appConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { aiExtractorService } from "../services/aiExtractorService";
import { blobService } from "../services/blobService";
import { confidenceService } from "../services/confidenceService";
import { ocrService } from "../services/ocrService";
import { outcomeService } from "../services/outcomeService";
import { pdfTextService } from "../services/pdfTextService";
import { ProcessService, processService } from "../services/processService";
import { ProcessDocumentRequest } from "../types/process";
import { parseProcessDocumentRequest } from "../utils/processDocumentValidator";
import { errorResponse, okResponse } from "../utils/responseBuilder";
import { isValidationError, validationError } from "../utils/validationError";

export const processDocumentFunction = (documents: ProcessService) => {
  const readRequest = async (request: HttpRequest): Promise<ProcessDocumentRequest> => {
    const body = await request.json().catch(() => {
      throw validationError("Request body must be valid JSON");
    });
    return parseProcessDocumentRequest(body);
  };

  const handler = async (request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    try {
      const input = await readRequest(request);
      const { documentId, attempt } = input;
      const result = await documents.process(input);

      if (!result) {
        return errorResponse(HTTP_STATUS.NOT_FOUND, `File for document ${documentId} not found in storage`);
      }
      if (result.status === "Failed") {
        context.error(`processDocument failed: documentId=${documentId} attempt=${attempt}: ${result.errorMessage}`);
        return { status: HTTP_STATUS.INTERNAL_SERVER_ERROR, jsonBody: result };
      }

      context.log(
        `Document processed: documentId=${documentId} attempt=${attempt} textSource=${result.textSource} ` +
          `type=${result.documentType} status=${result.status} confidence=${result.confidence}`,
      );
      return okResponse(result);
    } catch (err) {
      if (isValidationError(err)) return errorResponse(HTTP_STATUS.BAD_REQUEST, err.message);
      context.error("processDocument failed:", (err as Error).message);
      return errorResponse(HTTP_STATUS.INTERNAL_SERVER_ERROR, "Could not process document");
    }
  };

  return {
    handler,
  };
};

const documents = processService(
  pdfTextService(blobService(config.storage), ocrService(config.ocr)),
  aiExtractorService(config.ai),
  outcomeService(confidenceService()),
);

app.http("processDocument", {
  methods: ["POST"],
  authLevel: "function",
  route: ROUTES.processDocument,
  handler: processDocumentFunction(documents).handler,
});
