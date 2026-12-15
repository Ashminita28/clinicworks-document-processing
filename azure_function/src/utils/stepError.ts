export const getErrorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err));

export const runStep = async <T>(step: string, action: () => Promise<T>): Promise<T> => {
  try {
    return await action();
  } catch (err) {
    throw new Error(`${step} failed: ${getErrorMessage(err)}`, { cause: err });
  }
};
