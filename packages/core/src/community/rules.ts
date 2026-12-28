import { community } from "@tokuly/api";
import * as v from "valibot";
import { INVITE_NOTE_LENGTH } from "../invites";
import { checkPoll, type PollDraft, THREAD_POLL } from "../polls";
import { protoMaxItems } from "../proto-rules";
import { webAddressRule, wholeNumberRule } from "../text-rules";
import { type EventDraft, eventMoment } from "./event-draft";
import {
  CHANNEL_DESCRIPTION_LENGTH,
  CHANNEL_NAME_LENGTH,
  MUTED_WORD_LENGTH,
  REPLY_BODY_LENGTH,
  STAFF_REASON_LENGTH,
  THREAD_BODY_LENGTH,
  THREAD_TAGS_MAX,
  THREAD_TITLE_LENGTH,
} from "./limits";

/**
 * The rules of a community's profile as the creation and settings forms
 * check them before saving: the server's (community `validate.rs`), with its
 * reasons as the messages. Lengths count graphemes of the text as the server
 * stores it: control characters dropped, trimmed, and a one-line text with
 * its runs of blank space made one space. The handle follows a person's
 * (`@tokuly/core/profile/rules`), in a namespace of its own; the school name
 * too. Move to the proto (`buf.validate`) with community's rules.
 */

export const COMMUNITY_NAME_MAX = 50;
export const COMMUNITY_DESCRIPTION_MAX = 1000;
export const COMMUNITY_TAGS_MAX = 10;
export const TAG_MAX = 30;
/** Rules a community may have (`CreateCommunityRequest.rules`, the same on an update). */
export const RULES_MAX = protoMaxItems(community.CreateCommunityRequestSchema, "rules");
export const RULE_TITLE_MAX = 80;
export const RULE_BODY_MAX = 500;
export const QUESTIONS_MAX = 5;
export const QUESTION_MAX = 200;

/** Text as the server stores it (`text::clean`): line breaks kept, other control characters dropped, trimmed. */
export function cleanText(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{Cc}\n]/gu, "")
    .trim();
}

/** One line as the server stores it (`text::clean_line`): runs of blank space made one space. */
export function cleanLine(text: string): string {
  return cleanText(text).split(/\s+/u).filter(Boolean).join(" ");
}

/**
 * Most UTF-8 bytes per character the server lets a text take
 * (`text::fits`): fifty characters stacked with hundreds of combining marks
 * are not fifty characters anyone means to write.
 */
const BYTES_PER_CHAR = 40;

/** At most `max` graphemes, and not, behind that count, more than 40 bytes each. */
const fits = (max: number, reason: string) =>
  [v.maxGraphemes(max, reason), v.maxBytes(max * BYTES_PER_CHAR, reason)] as const;

/** A one-line text of 1–`max` graphemes as stored. */
const line = (max: number, reason: string) =>
  v.pipe(v.string(), v.transform(cleanLine), v.minGraphemes(1, reason), ...fits(max, reason));

/** A text of at most `max` graphemes as stored. */
const text = (max: number, reason: string) =>
  v.pipe(v.string(), v.transform(cleanText), ...fits(max, reason));

export const communityNameRule = line(COMMUNITY_NAME_MAX, "NAME_INVALID");

export const communityDescriptionRule = text(COMMUNITY_DESCRIPTION_MAX, "DESCRIPTION_TOO_LONG");

/** Tags as typed (`#a, b　c`), each as the server stores it: NFKC, lower case, without `#`. */
export function tagsOf(typed: string): string[] {
  const tags = typed
    .split(/[\s,、，]+/)
    .map((tag) =>
      tag
        .replace(/^[#＃]/, "")
        .normalize("NFKC")
        .toLowerCase(),
    )
    .filter(Boolean);
  return [...new Set(tags)];
}

/**
 * Letters, digits and `_`, 1–30 graphemes (`text::normalize_tag`). Rust's
 * `is_alphanumeric` is Unicode Alphabetic or Numeric: Alphabetic also holds
 * the vowel signs of Indic scripts, which are no letters (`\p{L}`).
 */
const tagRule = v.pipe(
  v.string(),
  v.regex(/^[\p{Alphabetic}\p{N}_]+$/u, "TAG_INVALID"),
  v.maxGraphemes(TAG_MAX, "TAG_INVALID"),
);

/** The tags field as typed. */
export const communityTagsRule = v.pipe(
  v.string(),
  v.transform(tagsOf),
  v.array(tagRule),
  v.maxLength(COMMUNITY_TAGS_MAX, "TOO_MANY_TAGS"),
);

export const ruleTitleRule = line(RULE_TITLE_MAX, "RULE_INVALID");
export const ruleBodyRule = text(RULE_BODY_MAX, "RULE_INVALID");
export const joinQuestionRule = line(QUESTION_MAX, "QUESTION_INVALID");

// ───────────── What members write ─────────────

/** The title of a thread or an event. */
export const communityTitleRule = line(THREAD_TITLE_LENGTH, "TITLE_INVALID");
export const threadBodyRule = text(THREAD_BODY_LENGTH, "BODY_TOO_LONG");
export const replyBodyRule = text(REPLY_BODY_LENGTH, "BODY_TOO_LONG");

/** Which field a refusal of a thread is about, new or edited. */
export const THREAD_FIELD_OF_REASON = {
  TITLE_INVALID: "title",
  BODY_TOO_LONG: "body",
  THREAD_EMPTY: "body",
  TAG_INVALID: "tags",
  TOO_MANY_TAGS: "tags",
} as const;
export const NEW_THREAD_FIELD_OF_REASON = {
  ...THREAD_FIELD_OF_REASON,
  POLL_INVALID: "poll",
} as const;
export const REPLY_FIELD_OF_REASON = { BODY_TOO_LONG: "body", REPLY_EMPTY: "body" } as const;

/** The tags of a thread as typed. */
export const threadTagsRule = v.pipe(
  v.string(),
  v.transform(tagsOf),
  v.array(tagRule),
  v.maxLength(THREAD_TAGS_MAX, "TOO_MANY_TAGS"),
);

/** A poll under a new thread; none is fine. */
export const threadPollRule = v.pipe(
  v.optional(v.custom<PollDraft>((poll) => typeof poll === "object" && poll !== null)),
  v.check((poll) => !poll || checkPoll(poll, THREAD_POLL).ready, "POLL_INVALID"),
);

export const JOIN_ANSWER_MAX = 500;
/** The answer to a join question; every one is asked for. */
export const joinAnswerRule = v.pipe(
  v.string(),
  v.transform(cleanText),
  v.nonEmpty("ANSWERS_REQUIRED"),
  ...fits(JOIN_ANSWER_MAX, "ANSWER_TOO_LONG"),
);

// ───────────── What the staff writes ─────────────

/** The reason of a removal, a ban, a look-up; asked for when `required`. */
export const staffReasonRule = (required: boolean) =>
  v.pipe(
    v.string(),
    v.transform(cleanLine),
    v.check((reason) => !required || reason !== "", "REASON_REQUIRED"),
    ...fits(STAFF_REASON_LENGTH, "REASON_TOO_LONG"),
  );

/** Which field a refusal of the staff's forms is about. */
export const REASON_FIELD_OF_REASON = {
  REASON_REQUIRED: "reason",
  REASON_TOO_LONG: "reason",
} as const;
export const CHANNEL_FIELD_OF_REASON = {
  CHANNEL_NAME_INVALID: "name",
  DESCRIPTION_TOO_LONG: "description",
} as const;
export const INVITE_FIELD_OF_REASON = { NOTE_TOO_LONG: "note" } as const;
export const MUTED_WORD_FIELD_OF_REASON = {
  MUTED_WORD_INVALID: "word",
  TOO_MANY_MUTED_WORDS: "word",
} as const;

export const channelNameRule = line(CHANNEL_NAME_LENGTH, "CHANNEL_NAME_INVALID");
export const channelDescriptionRule = text(CHANNEL_DESCRIPTION_LENGTH, "DESCRIPTION_TOO_LONG");
export const inviteNoteRule = text(INVITE_NOTE_LENGTH, "NOTE_TOO_LONG");
export const communityMutedWordRule = line(MUTED_WORD_LENGTH, "MUTED_WORD_INVALID");

// ───────────── Events ─────────────

export const EVENT_DESCRIPTION_MAX = 3000;
export const EVENT_PLACE_MAX = 100;
export const EVENT_ADDRESS_MAX = 200;
export const EVENT_CAPACITY_MAX = 100_000;
const EVENT_URL_MAX_BYTES = 500;
/** The longest an event lasts. */
const EVENT_MAX_MS = 31 * 86_400_000;

export const eventDescriptionRule = text(EVENT_DESCRIPTION_MAX, "DESCRIPTION_TOO_LONG");
export const eventPlaceRule = line(EVENT_PLACE_MAX, "PLACE_INVALID");
export const eventAddressRule = v.pipe(
  v.string(),
  v.transform(cleanLine),
  ...fits(EVENT_ADDRESS_MAX, "PLACE_INVALID"),
);
/** Where an online event is; it may be added later. */
export const eventUrlRule = webAddressRule({
  reason: "URL_INVALID",
  maxBytes: EVENT_URL_MAX_BYTES,
});
/** How many may come, as typed; empty: as many as come. */
export const eventCapacityRule = wholeNumberRule({
  min: 0,
  max: EVENT_CAPACITY_MAX,
  reason: "CAPACITY_INVALID",
  optional: true,
});

/** Which field a refusal of an event is about. */
export const EVENT_FIELD_OF_REASON = {
  TITLE_INVALID: "title",
  TIME_INVALID: "date",
  PLACE_INVALID: "placeName",
  URL_INVALID: "onlineUrl",
  CAPACITY_INVALID: "capacity",
  DESCRIPTION_TOO_LONG: "description",
} as const;

/**
 * What is wrong with the times of a draft, by where it is typed: a start that cannot be read, or an
 * end that is half given, not after the start, or more than 31 days later. Whether the start is
 * still to come is the server's to say.
 */
export function eventTimesProblem(
  draft: Pick<EventDraft, "date" | "time" | "endDate" | "endTime">,
  zone: string,
): "start" | "end" | undefined {
  const start = eventMoment(draft.date, draft.time, zone);
  if (!start) return "start";
  if (!draft.endDate && !draft.endTime) return undefined;
  const end = eventMoment(draft.endDate, draft.endTime, zone);
  return end > start && end - start <= EVENT_MAX_MS ? undefined : "end";
}

export const CHECK_IN_DIGITS = 6;
/** The code the organiser shows at the door. */
export const checkInCodeRule = v.pipe(
  v.string(),
  v.trim(),
  v.regex(/^\d*$/, "CODE_INVALID"),
  v.length(CHECK_IN_DIGITS, "CODE_INVALID"),
);
