import { AiConfig } from "../types/config";
import { AiExtractor, Extraction } from "../types/extraction";
import { runStep } from "../utils/stepError";
import { geminiExtractorService } from "./geminiExtractorService";

const PROVIDERS = new Map<string, (config: AiConfig) => AiExtractor>([
  ["gemini", (config) => geminiExtractorService(config.gemini)],
]);

export const aiExtractorService = (config: AiConfig): AiExtractor => {
  const createProvider = (): AiExtractor => {
    const create = PROVIDERS.get(config.provider);
    if (!create) throw new Error(`Unknown AI_PROVIDER "${config.provider}", expected ${[...PROVIDERS.keys()].join(", ")}`);
    return create(config);
  };

  const extract = (text: string): Promise<Extraction> =>
    runStep("AI extraction", async () => createProvider().extract(text));

  return {
    extract,
  };
};
