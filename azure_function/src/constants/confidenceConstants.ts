export const CONFIDENCE_MIN = 0.6;

export const CONFIDENCE_WEIGHTS = {
  responseQuality: 0.2,
  completeness: 0.3,
  formatValidation: 0.2,
  businessRules: 0.3,
} as const;

export const PARTIAL_SCORE = 0.5;
export const SCORE_DECIMALS = 2;
