import prettyBytes from "pretty-bytes";

/**
 * A size as people read it, in decimal units: "820 B", "12.3 kB", "3.4 MB",
 * "120 MB". With `language`, the number is written the language's way. The unit stays on the
 * number's line.
 */
export function byteSize(bytes: number | bigint, language?: string): string {
  return prettyBytes(Number(bytes), { locale: language ?? false, nonBreakingSpace: true });
}
