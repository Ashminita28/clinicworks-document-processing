import { EMPTY_EXTRACTION } from "../constants/extractionConstants";
import { DocumentText } from "../types/document";
import { AiExtractor } from "../types/extraction";
import { ProcessDocumentRequest } from "../types/process";
import { SaveResultRequest } from "../types/result";
import { getErrorMessage } from "../utils/stepError";
import { OutcomeService } from "./outcomeService";
import { PdfTextService } from "./pdfTextService";

export const processService = (pdfText: PdfTextService, ai: AiExtractor, outcomes: OutcomeService) => {
  const process = async (request: ProcessDocumentRequest): Promise<SaveResultRequest | null> => {
    let document: DocumentText | null = null;

    try {
      document = await pdfText.extract(request.blobName);
      if (!document) return null;

      const extraction = document.text ? await ai.extract(document.text) : EMPTY_EXTRACTION;
      return outcomes.buildOutcome(request, document, extraction);
    } catch (err) {
      return outcomes.buildFailure(request, document, getErrorMessage(err));
    }
  };

  return {
    process,
  };
};

export type ProcessService = ReturnType<typeof processService>;
