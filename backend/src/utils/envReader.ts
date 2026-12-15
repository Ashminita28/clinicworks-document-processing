export const getRequiredEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing environment variable: ${key}`);
  return value;
};

export const getEnv = (key: string, fallback = ""): string => process.env[key] || fallback;

export const getNumberEnv = (key: string, fallback: number): number => Number(process.env[key]) || fallback;

export const getBooleanEnv = (key: string): boolean => process.env[key] === "true";
