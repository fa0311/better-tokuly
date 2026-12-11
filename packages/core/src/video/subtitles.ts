/** Languages offered for a subtitle track, most likely first; the name is what the player's menu shows by default. */
export const SUBTITLE_LANGUAGES: { tag: string; name: string }[] = [
  { tag: "ja", name: "日本語" },
  { tag: "en", name: "English" },
  { tag: "ko", name: "한국어" },
  { tag: "zh-Hans", name: "简体中文" },
  { tag: "zh-Hant", name: "繁體中文" },
  { tag: "es", name: "Español" },
  { tag: "pt-BR", name: "Português (Brasil)" },
  { tag: "fr", name: "Français" },
  { tag: "de", name: "Deutsch" },
  { tag: "id", name: "Bahasa Indonesia" },
  { tag: "th", name: "ไทย" },
  { tag: "vi", name: "Tiếng Việt" },
];

/** The start of a WebVTT file, shown where a track's text is typed. */
export const SUBTITLE_SAMPLE = "WEBVTT\n\n00:00:01.000 --> 00:00:04.000\n";

/** The largest subtitle file the server takes. */
export const SUBTITLE_FILE_MAX_BYTES = 1024 * 1024;

/** A language's own name, or its tag when the list does not know it. */
export function subtitleLanguageName(tag: string): string {
  return SUBTITLE_LANGUAGES.find((entry) => entry.tag === tag)?.name ?? tag;
}
