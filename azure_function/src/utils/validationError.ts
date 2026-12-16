import { VALIDATION_ERROR_NAME } from "../constants/errorConstants";

export const validationError = (message: string): Error => {
  const error = new Error(message);
  error.name = VALIDATION_ERROR_NAME;
  return error;
};

export const isValidationError = (err: unknown): err is Error =>
  err instanceof Error && err.name === VALIDATION_ERROR_NAME;
