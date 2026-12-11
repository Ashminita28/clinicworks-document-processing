import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { getDocumentInfo } from "../services/blobService";

export async function documentInfo(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const blobName = request.params.blobName;

  try {
    const info = await getDocumentInfo(blobName);
    if (!info) {
      return { status: 404, jsonBody: { error: "Document not found" } };
    }
    return { jsonBody: info };
  } catch (err) {
    context.error("documentInfo failed:", (err as Error).message);
    return { status: 500, jsonBody: { error: "Could not read document" } };
  }
}

app.http("documentInfo", {
  methods: ["GET"],
  authLevel: "function",            
  route: "documents/{blobName}",    
  handler: documentInfo,
});