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

/** What BCP 47 tags are compared by: players write them in their own case and separator. */
const comparable = (tag: string) => tag.toLowerCase().replaceAll("_", "-");

/** The track in `language`: that very tag, else one of the same language (`en` for `en-US`). */
export function subtitleTrackIn<T extends { language: string }>(
  tracks: readonly T[],
  language: string,
): T | undefined {
  const wanted = comparable(language);
  const base = (tag: string) => tag.split("-")[0];
  return (
    tracks.find((track) => comparable(track.language) === wanted) ??
    tracks.find((track) => base(comparable(track.language)) === base(wanted))
  );
}

/**
 * The track a player opens with: the one in the language the viewer last
 * chose (`"off"`: none). Without such a choice, or without that language,
 * a video that has a default track opens with the one in the viewer's own
 * language if there is one, else with the default; one that has none opens
 * without subtitles.
 */
export function initialSubtitleTrack(
  tracks: readonly { id: string; language: string; isDefault: boolean }[],
  chosen: string | null,
  viewerLanguage: string,
): string | null {
  if (chosen === "off") return null;
  const preferred = chosen ? tracks.find((track) => track.language === chosen) : undefined;
  if (preferred) return preferred.id;
  const standard = tracks.find((track) => track.isDefault);
  if (!standard) return null;
  return (subtitleTrackIn(tracks, viewerLanguage) ?? standard).id;
}
