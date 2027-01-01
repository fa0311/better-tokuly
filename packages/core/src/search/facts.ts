import { search, toMillis } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { ageOrDay, compactNumber, formatNearDate } from "../format";
import type { IdentityProps } from "../identity";
import { extraFlag, extraNumber, extraText, hitExtra, isKind, kindSlug } from "./kinds";

const K = search.SearchKind;

/** What a line about a result is made of, each with an icon or without one in the apps. */
export type HitFactId =
  "author" | "handle" | "age" | "reply" | "audience" | "size" | "comments" | "detail" | "sensitive";

export interface HitFact {
  id: HitFactId;
  text: string;
}

/** How an app says a person's name and somebody's handle. */
export interface HitWords {
  i18n: I18n;
  nameOf(who: IdentityProps): string;
  handleOf(who: IdentityProps): string;
  nowMs?: number;
}

/** A room or a stream that is on, as their domains publish it: `SPACE_STATE_LIVE`, `STREAM_STATUS_LIVE`. */
const ON_NOW = 2;

/** Whether a room or a stream among the results is on now; the others are announced. */
export function isOnNow(hit: search.SearchHit): boolean {
  const state = hit.kind === K.SPACE ? "state" : hit.kind === K.LIVE ? "status" : undefined;
  return state !== undefined && extraNumber(hitExtra(hit), state) === ON_NOW;
}

/**
 * What is said of a result under its title, in order: who it is from, when it was posted, how many
 * follow it. What is empty or unknown is left out.
 */
export function hitFacts(
  hit: search.SearchHit,
  { i18n, nameOf, handleOf, nowMs = Date.now() }: HitWords,
): HitFact[] {
  const extra = hitExtra(hit);
  const t = i18n.getFixedT(null, "search");
  const at = toMillis(hit.createdAt);
  const author = { id: "author" as const, text: nameOf({ user: hit.owner }) };
  // What is announced says when it will be.
  const when =
    at > nowMs ? formatNearDate(i18n.language, at, "dayWeekdayTime", { now: nowMs }) : "";
  const age = { id: "age" as const, text: at ? when || ageOrDay(i18n, at, nowMs) : "" };
  const counted = (key: string, count: number | undefined, id: HitFactId = "size"): HitFact => ({
    id,
    text:
      count === undefined ? "" : t(key, { count, formatted: compactNumber(i18n.language, count) }),
  });
  const comments = (count = 0): HitFact => ({
    id: "comments",
    text: count > 0 ? compactNumber(i18n.language, count) : "",
  });
  const flag = (id: HitFactId, on: boolean, key: string): HitFact => ({
    id,
    text: on ? t(key) : "",
  });

  const facts = (): HitFact[] => {
    switch (hit.kind) {
      case K.USER:
        return [
          {
            id: "handle",
            text: handleOf({ user: hit.owner ?? { handle: extraText(extra, "handle") } }),
          },
        ];
      case K.CHANNEL:
        return [
          { id: "handle", text: handleOf({ channel: { handle: extraText(extra, "handle") } }) },
          counted("hit.subscribers", extraNumber(extra, "subscriber_count")),
        ];
      case K.NOTE:
        return [
          { id: "author", text: author.text || extraText(extra, "author_name") },
          age,
          flag("reply", extraText(extra, "reply_to_id") !== "", "hit.reply"),
        ];
      case K.VIDEO:
      case K.SHORT:
      case K.LIVE:
      case K.CLIP:
      case K.PLAYLIST:
        return [{ id: "author", text: extraText(extra, "channel_name") || author.text }, age];
      case K.STAMP_PACK:
        return [
          ...(extraFlag(extra, "official") || hit.owner?.deleted ? [] : [author]),
          counted("hit.stampCount", extraNumber(extra, "stamp_count")),
        ];
      case K.HASHTAG:
        return [counted("hit.noteCount", extraNumber(extra, "note_count"))];
      case K.PLACE:
        return [];
      case K.ANSWER:
        return [
          { id: "author", text: author.text && t("hit.answeredBy", { name: author.text }) },
          age,
          flag("detail", extraFlag(extra, "anonymous"), "hit.anonymousQuestion"),
          comments(extraNumber(extra, "comment_count")),
        ];
      case K.EMOJI:
        return [
          { id: "detail", text: extraText(extra, "category") },
          flag("detail", extraFlag(extra, "hit.animated"), "hit.animated"),
          flag("sensitive", extraFlag(extra, "sensitive"), "hit.contentWarning"),
        ];
      case K.COMMUNITY: {
        const handle = extraText(extra, "handle");
        return [
          { id: "handle", text: handle && `@${handle}` },
          counted("hit.members", extraNumber(extra, "member_count"), "audience"),
          { id: "detail", text: extraText(extra, "school_name") },
        ];
      }
      case K.THREAD:
        return [
          extraFlag(extra, "anonymous") ? { id: "detail", text: t("hit.anonymousAuthor") } : author,
          age,
          comments(extraNumber(extra, "reply_count")),
        ];
      case K.SPACE:
        return [author, age];
      default:
        return [{ id: "author", text: extraText(extra, "source_name") || author.text }, age];
    }
  };
  return facts().filter((fact) => fact.text !== "");
}

/** What is said of a result in one line of the list while typing: what kind it is, and whose. */
export function hitLine(hit: search.SearchHit, words: HitWords): string {
  const kind = isKind(hit.kind)
    ? words.i18n.t(`kinds.${kindSlug(hit.kind)}`, { ns: "search" })
    : "";
  const [first] = hitFacts(hit, words);
  if (hit.kind === K.HASHTAG) return first?.text ?? kind;
  const owner =
    hit.kind === K.USER || hit.kind === K.CHANNEL
      ? first?.id === "handle" && first.text
      : hit.owner && !hit.owner.deleted && words.nameOf({ user: hit.owner });
  const parts = hit.kind === K.USER || hit.kind === K.CHANNEL ? [owner, kind] : [kind, owner];
  return parts.filter(Boolean).join(" · ");
}
