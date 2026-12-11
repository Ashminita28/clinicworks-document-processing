import { BlobServiceClient } from "@azure/storage-blob";
import { config } from "../config/env";

export interface DocumentInfo {
  name: string;
  sizeBytes?: number;
  contentType?: string;
  uploadedAt?: Date;
}

const containerClient = BlobServiceClient
  .fromConnectionString(config.storage.connectionString)
  .getContainerClient(config.storage.container);

export async function getDocumentInfo(blobName: string): Promise<DocumentInfo | null> {
  const blob = containerClient.getBlobClient(blobName);

  if (!(await blob.exists())) {
    return null;
  }

  const props = await blob.getProperties();
  return {
    name: blobName,
    sizeBytes: props.contentLength,
    contentType: props.contentType,
    uploadedAt: props.createdOn,
  };
}