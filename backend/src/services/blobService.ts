import { BlobServiceClient } from "@azure/storage-blob";
import config from "../config/env";
import { DocumentSummary, UploadResult } from "../types/document";

const containerClient = BlobServiceClient
  .fromConnectionString(config.storage.connectionString)
  .getContainerClient(config.storage.container);

export async function uploadDocument(
  buffer: Buffer,
  originalName: string,
  contentType: string,
): Promise<UploadResult> {
  const safeName = originalName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const blobName = `${Date.now()}-${safeName}`;
  const blob = containerClient.getBlockBlobClient(blobName);

  await blob.uploadData(buffer, { blobHTTPHeaders: { blobContentType: contentType } });
  return { blobName, url: blob.url };
}

export async function listDocuments(): Promise<DocumentSummary[]> {
  const items: DocumentSummary[] = [];
  for await (const b of containerClient.listBlobsFlat()) {
    items.push({ name: b.name, size: b.properties.contentLength, uploadedAt: b.properties.createdOn });
  }
  return items;
}
