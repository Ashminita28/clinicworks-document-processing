import { useRef, useState, type FormEvent } from "react";
import { documentApi } from "../api/documentApi";
import {
  ACCEPTED_FILE_TYPES,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
  MAX_PROCESSED_BY_LENGTH,
} from "../constants/documentConstants";
import type { Message } from "../types";
import { errorMessage, uploadedMessage } from "../utils/messageBuilder";
import { MessageBanner } from "./MessageBanner";

interface Props {
  processedBy: string;
  onProcessedByChange: (value: string) => void;
  onUploaded: () => void;
}

export function UploadForm({ processedBy, onProcessedByChange, onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!file) return setMessage({ text: "Choose a PDF first.", kind: "error" });
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return setMessage({ text: `The file is larger than ${MAX_FILE_SIZE_MB} MB.`, kind: "error" });
    }

    setBusy(true);
    setMessage({ text: `Uploading ${file.name}…`, kind: "ok" });
    try {
      setMessage(uploadedMessage(await documentApi.upload(file, processedBy.trim())));
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      onUploaded();
    } catch (err) {
      setMessage(errorMessage("Upload failed", err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>Upload</h2>
      <p className="hint">
        Select a clinical document (PDF, text or scanned, up to {MAX_FILE_SIZE_MB} MB) and submit it for processing. Blood
        Pressure and HbA1c are supported.
      </p>
      <form onSubmit={handleSubmit}>
        <label>
          Document
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            required
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <label>
          Processed by
          <input
            type="text"
            maxLength={MAX_PROCESSED_BY_LENGTH}
            placeholder="User"
            value={processedBy}
            onChange={(e) => onProcessedByChange(e.target.value)}
          />
        </label>
        <button type="submit" disabled={busy}>
          {busy ? "Uploading…" : "Upload & process"}
        </button>
      </form>
      <MessageBanner message={message} />
    </section>
  );
}
