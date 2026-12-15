import createClient, {
  AnalyzeOperationOutput,
  AnalyzeResultOutput,
  getLongRunningPoller,
  isUnexpected,
} from "@azure-rest/ai-document-intelligence";
import { OCR_MODEL_ID, OCR_POLL_INTERVAL_MS, OCR_TIMEOUT_MS } from "../constants/ocrConstants";
import { OcrConfig } from "../types/config";
import { OcrText } from "../types/document";
import { runStep } from "../utils/stepError";

const averageWordConfidence = (result: AnalyzeResultOutput): number | null => {
  const confidences = result.pages.flatMap((page) => page.words ?? []).map((word) => word.confidence);
  if (confidences.length === 0) return null;
  const average = confidences.reduce((sum, confidence) => sum + confidence, 0) / confidences.length;
  return Number(average.toFixed(4));
};

export const ocrService = (config: OcrConfig) => {
  const analyze = async (pdf: Buffer): Promise<OcrText> => {
    const abortSignal = AbortSignal.timeout(OCR_TIMEOUT_MS);
    const client = createClient(config.endpoint, { key: config.key });
    const response = await client.path("/documentModels/{modelId}:analyze", OCR_MODEL_ID).post({
      contentType: "application/json",
      body: { base64Source: pdf.toString("base64") },
      abortSignal,
    });
    if (isUnexpected(response)) {
      throw new Error(`Document Intelligence returned HTTP ${response.status}: ${response.body.error.message}`);
    }

    const poller = getLongRunningPoller(client, response, { intervalInMs: OCR_POLL_INTERVAL_MS });
    const { status, analyzeResult, error } = (await poller.pollUntilDone({ abortSignal })).body as AnalyzeOperationOutput;
    if (!analyzeResult) throw new Error(error?.message ?? `Document Intelligence returned no result (status: ${status})`);

    return {
      text: analyzeResult.content.trim(),
      pageCount: analyzeResult.pages.length,
      confidence: averageWordConfidence(analyzeResult),
    };
  };

  const read = (pdf: Buffer): Promise<OcrText> => runStep("OCR", () => analyze(pdf));

  return {
    read,
  };
};

export type OcrService = ReturnType<typeof ocrService>;
