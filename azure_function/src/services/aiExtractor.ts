import { AiConfig } from "../types/config";
import { Extraction } from "../types/extraction";
import { runStep } from "../utils/stepError";
import { geminiExtractor } from "./geminiExtractor";

export interface AiExtractor {
  extract: (text: string) => Promise<Extraction>;
}


const PROVIDERS = new Map<string, (config: AiConfig) => AiExtractor>([
  ["gemini", (config) => geminiExtractor(config.gemini)],
]);

export const aiExtractor = (config: AiConfig): AiExtractor => {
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
