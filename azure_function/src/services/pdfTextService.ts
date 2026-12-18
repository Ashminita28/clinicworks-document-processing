import { MIN_SELECTABLE_TEXT_CHARS } from "../constants/ocrConstants";
import { DocumentText, PdfText } from "../types/document";
import { runStep } from "../utils/stepError";
import { BlobService } from "./blobService";
import { OcrService } from "./ocrService";

export const pdfTextService = (blobs: BlobService, ocr: OcrService) => {
  const readSelectableText = async (pdf: Buffer): Promise<PdfText> => {
    // unpdf is ESM only; a static import fails on Node versions before 22.12.
    const { extractText } = await import("unpdf");
    const { text: pages, totalPages } = await extractText(new Uint8Array(pdf));
    const text = pages.join("\n\n").trim();
    return { text, pageCount: totalPages, charCount: text.length };
  };

  const extract = async (blobName: string): Promise<DocumentText | null> => {
    const pdf = await runStep("Blob download", () => blobs.download(blobName));
    if (!pdf) return null;

    const selectable = await runStep("PDF text extraction", () => readSelectableText(pdf));
    if (selectable.charCount >= MIN_SELECTABLE_TEXT_CHARS) {
      return { ...selectable, textSource: "text", ocrConfidence: null };
    }

    const { text, pageCount, confidence } = await ocr.read(pdf);

    if (pageCount < selectable.pageCount) {
      throw new Error(`OCR failed: only ${pageCount} of ${selectable.pageCount} pages were read`);
    }
    return {
      text,
      pageCount,
      charCount: text.length,
      textSource: "ocr",
      ocrConfidence: confidence,
    };
  };

  return {
    extract,
  };
};

export type PdfTextService = ReturnType<typeof pdfTextService>;
