import * as v from "valibot";
import { reasonOf } from "../form";
import { NO_CONTROLS, cleanLine as spaced, textRule } from "../text-rules";
import { DESCRIPTION_MAX, TITLE_MAX } from "./studio";
import { SUBTITLE_FILE_MAX_BYTES } from "./subtitles";

/**
 * The rules of the channel form as it checks them before saving: the
 * server's (video `validate.rs`), with its reasons as the messages. Lengths
 * count graphemes after trimming, as the server does; the handle follows a
 * person's (`@tokuly/core/profile/rules`). Move to the proto
 * (`buf.validate`) with video's rules.
 */

export const CHANNEL_NAME_MAX = 50;
export const CHANNEL_DESCRIPTION_MAX = 1000;
export const CHANNEL_LINKS_MAX = 5;
export const LINK_TITLE_MAX = 30;
/** UTF-8 bytes, as the server measures a link (`MAX_LINK_URL`). */
export const LINK_URL_MAX_BYTES = 500;

export const channelNameRule = v.pipe(
  v.string(),
  v.trim(),
  v.minGraphemes(1, "CHANNEL_NAME_INVALID"),
  v.maxGraphemes(CHANNEL_NAME_MAX, "CHANNEL_NAME_INVALID"),
  v.regex(/^\P{Cc}*$/u, "CHANNEL_NAME_INVALID"),
);

/** Line breaks and tabs are fine; other control characters are not. */
export const channelDescriptionRule = v.pipe(
  v.string(),
  v.trim(),
  v.maxGraphemes(CHANNEL_DESCRIPTION_MAX, "CHANNEL_DESCRIPTION_TOO_LONG"),
  v.regex(/^(?:\P{Cc}|[\n\r\t])*$/u, "CHANNEL_DESCRIPTION_TOO_LONG"),
);

/** An absolute http(s) address with a host, at most 500 bytes (`is_web_url`). */
function webUrl(text: string): boolean {
  if (new TextEncoder().encode(text).length > LINK_URL_MAX_BYTES) return false;
  try {
    const url = new URL(text);
    return (url.protocol === "http:" || url.protocol === "https:") && url.host !== "";
  } catch {
    return false;
  }
}

/** A link's title: 1–30 characters on one line (every link sent needs one). */
export const linkTitleRule = v.pipe(
  v.string(),
  v.trim(),
  v.minGraphemes(1, "CHANNEL_LINKS_INVALID"),
  v.maxGraphemes(LINK_TITLE_MAX, "CHANNEL_LINKS_INVALID"),
  v.regex(/^\P{Cc}*$/u, "CHANNEL_LINKS_INVALID"),
);

export const linkUrlRule = v.pipe(v.string(), v.trim(), v.check(webUrl, "CHANNEL_LINKS_INVALID"));

/** What is wrong with a part of a link's row; nothing in a row left empty, which is not sent (`linksOf`). */
export function linkPartProblem(
  part: "title" | "url",
  row: { title: string; url: string },
): string | undefined {
  if (!row.title.trim() && !row.url.trim()) return undefined;
  return reasonOf(part === "title" ? linkTitleRule : linkUrlRule, row[part]);
}

/** The links of a channel as they are sent: trimmed, the rows left empty dropped. */
export const linksOf = (rows: { title: string; url: string }[]) =>
  rows
    .map(({ title, url }) => ({ title: title.trim(), url: url.trim() }))
    .filter(({ title, url }) => title || url);

/** Which field a refusal of a channel is about (a link's row is not said: those belong to none). */
export const CHANNEL_FIELD_OF_REASON = {
  CHANNEL_NAME_INVALID: "name",
  HANDLE_INVALID: "handle",
  HANDLE_RESERVED: "handle",
  HANDLE_TAKEN: "handle",
  CHANNEL_DESCRIPTION_TOO_LONG: "description",
} as const;

// ── A video, a playlist, subtitles, a guest of a party ──

export const PLAYLIST_DESCRIPTION_MAX = 1000;
export const GAME_MAX = 100;
export const SUBTITLE_LABEL_MAX = 40;
export const GUEST_NAME_MAX = 24;

const titleRule = (reason: string) =>
  textRule({
    max: TITLE_MAX,
    reason,
    required: true,
    count: "graphemes",
    pattern: NO_CONTROLS,
  });
export const videoTitleRule = titleRule("TITLE_INVALID");
export const playlistTitleRule = titleRule("PLAYLIST_TITLE_INVALID");
export const videoDescriptionRule = textRule({
  max: DESCRIPTION_MAX,
  reason: "DESCRIPTION_TOO_LONG",
  count: "graphemes",
});
export const gameRule = textRule({
  max: GAME_MAX,
  reason: "GAME_INVALID",
  stored: spaced,
  count: "graphemes",
});
/** Which field a refusal of a video's details is about. */
export const DETAILS_FIELD_OF_REASON = {
  TITLE_INVALID: "title",
  DESCRIPTION_TOO_LONG: "description",
  GAME_INVALID: "game",
} as const;
/** And of its being published. */
export const PUBLISH_FIELD_OF_REASON = { PUBLISH_TIME_INVALID: "at" } as const;
export const playlistDescriptionRule = textRule({
  max: PLAYLIST_DESCRIPTION_MAX,
  reason: "PLAYLIST_DESCRIPTION_TOO_LONG",
  count: "graphemes",
});
/** What a track is called; empty for the name of its language. */
export const subtitleLabelRule = textRule({
  max: SUBTITLE_LABEL_MAX,
  reason: "SUBTITLE_LABEL_INVALID",
  count: "graphemes",
  pattern: NO_CONTROLS,
});
/** How someone without an account is called in a watch party. */
export const guestNameRule = textRule({
  max: GUEST_NAME_MAX,
  reason: "GUEST_NAME_INVALID",
  required: true,
  stored: spaced,
  count: "graphemes",
});

/** The text of a track: what is in it only the server reads. */
export const subtitleFileRule = v.pipe(
  v.string(),
  v.maxBytes(SUBTITLE_FILE_MAX_BYTES, "SUBTITLE_TOO_LARGE"),
);

/** Which field a refusal of a track is about. */
export const SUBTITLE_FIELD_OF_REASON = {
  SUBTITLE_LABEL_INVALID: "label",
  SUBTITLE_INVALID: "content",
  SUBTITLE_TOO_LARGE: "content",
} as const;
