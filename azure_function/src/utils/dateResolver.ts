export type DateOrder = "dayFirst" | "monthFirst" | "mixed";

const NUMERIC_DATE = /(?<![\d/.-])(\d{1,2})\s*([/.-])\s*(\d{1,2})\s*\2\s*(\d{4}|\d{2})(?![\d/-])/;
const STATED_DAY_FIRST = /\bDD?\s*[/.-]\s*MM?\s*[/.-]\s*YY/i;
const STATED_MONTH_FIRST = /\bMM?\s*[/.-]\s*DD?\s*[/.-]\s*YY/i;
const MONTHS_IN_YEAR = 12;

const toIsoDate = (year: number, month: number, day: number): string | null => {
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isRealDate ? date.toISOString().slice(0, 10) : null;
};


const toFullYear = (year: string): number => {
  if (year.length === 4) return Number(year);
  const recent = 2000 + Number(year);
  return recent > new Date().getFullYear() ? recent - 100 : recent;
};


export const detectDateOrder = (documentText: string): DateOrder => {
  const dates = [...documentText.matchAll(new RegExp(NUMERIC_DATE, "g"))].map((match) => ({
    first: Number(match[1]),
    second: Number(match[3]),
  }));
  const showsDayFirst =
    STATED_DAY_FIRST.test(documentText) || dates.some((d) => d.first > MONTHS_IN_YEAR && d.second <= MONTHS_IN_YEAR);
  const showsMonthFirst =
    STATED_MONTH_FIRST.test(documentText) || dates.some((d) => d.second > MONTHS_IN_YEAR && d.first <= MONTHS_IN_YEAR);

  if (showsDayFirst && showsMonthFirst) return "mixed";
  return showsMonthFirst ? "monthFirst" : "dayFirst";
};

export const isNumericDate = (dateText: string): boolean => NUMERIC_DATE.test(dateText);


export const resolveNumericDate = (dateText: string, order: DateOrder): string | null => {
  const match = NUMERIC_DATE.exec(dateText);
  if (!match) return null;

  const [first, second, year] = [Number(match[1]), Number(match[3]), toFullYear(match[4])];
  const dayFirst = toIsoDate(year, second, first);
  const monthFirst = toIsoDate(year, first, second);

  if (order === "mixed" && dayFirst && monthFirst && dayFirst !== monthFirst) return null;
  return order === "monthFirst" ? (monthFirst ?? dayFirst) : (dayFirst ?? monthFirst);
};
