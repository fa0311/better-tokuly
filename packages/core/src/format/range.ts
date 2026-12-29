/**
 * The mark between the two ends of a range of days or times, and after or before one that is open:
 * "18:00〜21:00", "18:00〜"; other languages write "18:00–21:00", "18:00–".
 */
export const rangeMark = (language: string): string => (language.startsWith("ja") ? "〜" : "–");
