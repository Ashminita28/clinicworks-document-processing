export interface UploadResult {
  blobName: string;
  url: string;
}

export interface DocumentSummary {
  name: string;
  size?: number;
  uploadedAt?: Date;
}
