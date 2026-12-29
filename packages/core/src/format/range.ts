/**
 * The mark between the two ends of a range of days or times: "18:00〜21:00"; other languages write
 * "18:00–21:00".
 */
export const rangeMark = (language: string): string => (language.startsWith("ja") ? "〜" : "–");

/**
 * A start whose end is not said. Japanese writes "18:00〜", which reads "from 18:00"; elsewhere a mark
 * with nothing after it leads nowhere, so the start stands alone.
 */
export const openStart = (language: string, start: string): string =>
  language.startsWith("ja") ? `${start}${rangeMark(language)}` : start;
