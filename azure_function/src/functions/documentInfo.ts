import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { config } from "../config/env";
import { ROUTES } from "../constants/appConstants";
import { HTTP_STATUS } from "../constants/httpConstants";
import { BlobService, blobService } from "../services/blobService";
import { errorResponse, okResponse } from "../utils/responseBuilder";

export const documentInfoFunction = (blobs: BlobService) => {
  const handler = async (request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    try {
      const info = await blobs.getDocumentInfo(request.params.blobName);
      return info ? okResponse(info) : errorResponse(HTTP_STATUS.NOT_FOUND, "Document not found");
    } catch (err) {
      context.error("documentInfo failed:", (err as Error).message);
      return errorResponse(HTTP_STATUS.INTERNAL_SERVER_ERROR, "Could not read document");
    }
  };

  return {
    handler,
  };
};

app.http("documentInfo", {
  methods: ["GET"],
  authLevel: "function",
  route: ROUTES.documentInfo,
  handler: documentInfoFunction(blobService(config.storage)).handler,
});
