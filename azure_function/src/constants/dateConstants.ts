export const NUMERIC_DATE = /(?<![\d/.-])(\d{1,2})\s*([/.-])\s*(\d{1,2})\s*\2\s*(\d{4}|\d{2})(?![\d/-])/;
export const STATED_DAY_FIRST = /\bDD?\s*[/.-]\s*MM?\s*[/.-]\s*YY/i;
export const STATED_MONTH_FIRST = /\bMM?\s*[/.-]\s*DD?\s*[/.-]\s*YY/i;
export const MONTHS_IN_YEAR = 12;
