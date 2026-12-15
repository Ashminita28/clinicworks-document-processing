import { BlobServiceClient } from "@azure/storage-blob";
import { StorageConfig } from "../types/config";
import { UploadedFile } from "../types/document";
import { toBlobName } from "../utils/fileNameUtils";

export const blobService = (config: StorageConfig) => {
  const container = BlobServiceClient
    .fromConnectionString(config.connectionString)
    .getContainerClient(config.container);

  const upload = async (file: UploadedFile): Promise<string> => {
    const blobName = toBlobName(file.originalname);
    await container.getBlockBlobClient(blobName).uploadData(file.buffer, {
      blobHTTPHeaders: { blobContentType: file.mimetype },
    });
    return blobName;
  };

  const download = async (blobName: string): Promise<NodeJS.ReadableStream> => {
    const response = await container.getBlockBlobClient(blobName).download();
    if (!response.readableStreamBody) throw new Error("Blob has no content");
    return response.readableStreamBody;
  };

  const remove = async (blobName: string): Promise<void> => {
    await container.getBlockBlobClient(blobName).deleteIfExists();
  };

  return {
    upload,
    download,
    remove,
  };
};

export type BlobService = ReturnType<typeof blobService>;
