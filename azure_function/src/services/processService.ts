import { EMPTY_EXTRACTION } from "../constants/extractionConstants";
import { ProcessDocumentRequest, ProcessDocumentResult } from "../types/process";
import { getErrorMessage } from "../utils/stepError";
import { AiExtractor } from "./aiExtractor";
import { PdfTextService } from "./pdfText";

export const processService = (pdfText: PdfTextService, ai: AiExtractor) => {
  const process = async (request: ProcessDocumentRequest): Promise<ProcessDocumentResult | null> => {
    const result: ProcessDocumentResult = {
      documentId: request.documentId,
      attempt: request.attempt,
      textSource: null,
      ocrConfidence: null,
      extraction: null,
    };

    try {
      const document = await pdfText.extract(request.blobName);
      if (!document) return null;
      result.textSource = document.textSource;
      result.ocrConfidence = document.ocrConfidence;

      
      result.extraction = document.text ? await ai.extract(document.text) : EMPTY_EXTRACTION;
      return result;
    } catch (err) {
      return { ...result, error: getErrorMessage(err) };
    }
  };

  return {
    process,
  };
};

export type ProcessService = ReturnType<typeof processService>;
