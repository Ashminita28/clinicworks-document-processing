import { BlobServiceClient } from "@azure/storage-blob";
import { StorageConfig } from "../types/config";
import { DocumentInfo } from "../types/document";

export const blobService = (config: StorageConfig) => {
  const container = BlobServiceClient
    .fromConnectionString(config.connectionString)
    .getContainerClient(config.container);

  const getDocumentInfo = async (blobName: string): Promise<DocumentInfo | null> => {
    const blob = container.getBlobClient(blobName);
    if (!(await blob.exists())) return null;

    const properties = await blob.getProperties();
    return {
      name: blobName,
      sizeBytes: properties.contentLength,
      contentType: properties.contentType,
      uploadedAt: properties.createdOn,
    };
  };

  const download = async (blobName: string): Promise<Buffer | null> => {
    const blob = container.getBlobClient(blobName);
    if (!(await blob.exists())) return null;
    return blob.downloadToBuffer();
  };

  return {
    getDocumentInfo,
    download,
  };
};

export type BlobService = ReturnType<typeof blobService>;
