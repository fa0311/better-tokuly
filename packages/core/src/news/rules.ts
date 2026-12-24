import * as v from "valibot";
import { NO_CONTROLS, textRule, webAddressRule } from "../text-rules";

/** The rules of the staff's news forms, with the server's reasons (feed `news/sources.rs`). */

const URL_MAX = 2000;
/** Whether it may be fetched (a public address, the default port) is the server's answer. */
export const feedUrlRule = webAddressRule({
  reason: "INVALID_FEED_URL",
  maxBytes: URL_MAX,
  required: true,
});
/** Empty: the feed says. */
export const sourceSiteUrlRule = webAddressRule({ reason: "INVALID_SITE_URL", maxBytes: URL_MAX });

export const SOURCE_NAME_MAX = 100;
/** Empty: the feed says. */
export const sourceNameRule = textRule({
  max: SOURCE_NAME_MAX,
  reason: "INVALID_NAME",
  pattern: NO_CONTROLS,
});

const LANGUAGE_MAX = 35;
/** A BCP 47 tag such as `ja` or `en-US` (`ja_JP` too); empty is Japanese. */
export const sourceLanguageRule = textRule({
  max: LANGUAGE_MAX,
  reason: "INVALID_LANGUAGE",
  pattern: /^(?:[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*)?$/i,
});

/** A source carries at most this many default tags. */
const TAGS_MAX = 10;

/** Default tags as typed: separated by commas, 読点 or spaces; '#' is optional. */
export function parseTags(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/[,、\s]+/)
        .map((tag) =>
          tag
            .trim()
            .replace(/^[#＃]+/, "")
            .toLowerCase(),
        )
        .filter(Boolean),
    ),
  ];
}

export const sourceTagsRule = v.pipe(
  v.string(),
  v.transform(parseTags),
  v.maxLength(TAGS_MAX, "TOO_MANY_TAGS"),
);

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** The article ID in what staff pasted: the bare ID, or the address of its page in the app. */
export function articleIdFrom(input: string): string | undefined {
  return input.match(UUID)?.[0].toLowerCase();
}

export const articleAddressRule = v.pipe(
  v.string(),
  v.check((typed) => articleIdFrom(typed) !== undefined, "ARTICLE_ADDRESS_INVALID"),
);
