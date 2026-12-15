import { ResultRepository } from "../repositories/resultRepository";
import { SaveOutcome, SaveResultRequest } from "../types/result";

export const resultService = (repository: ResultRepository) => {
  const save = async (result: SaveResultRequest): Promise<SaveOutcome> => {
    if (await repository.update(result)) return "saved";
    return (await repository.exists(result.documentId)) ? "stale" : "notFound";
  };

  return {
    save,
  };
};

export type ResultService = ReturnType<typeof resultService>;
