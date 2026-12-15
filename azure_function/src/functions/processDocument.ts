import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { config } from "../config/env";
import { ROUTES } from "../constants/appConstants";
import { HTTP_STATUS } from "../constants/httpStatus";
import { aiExtractor } from "../services/aiExtractor";
import { blobService } from "../services/blobService";
import { ocrService } from "../services/ocr";
import { pdfTextService } from "../services/pdfText";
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
      if (result.error) {
        context.error(`processDocument failed: documentId=${documentId} attempt=${attempt}: ${result.error}`);
        return { status: HTTP_STATUS.INTERNAL_SERVER_ERROR, jsonBody: result };
      }

      context.log(
        `Document processed: documentId=${documentId} attempt=${attempt} textSource=${result.textSource} ` +
          `type=${result.extraction?.documentType} readings=${result.extraction?.readings.length}`,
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

const pdfText = pdfTextService(blobService(config.storage), ocrService(config.ocr));

app.http("processDocument", {
  methods: ["POST"],
  authLevel: "function",
  route: ROUTES.processDocument,
  handler: processDocumentFunction(processService(pdfText, aiExtractor(config.ai))).handler,
});
