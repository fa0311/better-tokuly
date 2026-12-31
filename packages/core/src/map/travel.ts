import { NO_BREAK } from "../format/no-break";

/** "8分" / "1時間20分" for a travel time; a number and its unit stay on one line. */
export function travelTime(seconds: number, language: string): string {
  const minutes = Math.max(1, Math.round(seconds / 60));
  const ja = language.startsWith("ja");
  if (minutes < 60) return ja ? `${minutes}分` : `${minutes}${NO_BREAK}min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (ja) return rest ? `${hours}時間${rest}分` : `${hours}時間`;
  return rest ? `${hours}${NO_BREAK}h ${rest}${NO_BREAK}min` : `${hours}${NO_BREAK}h`;
}
