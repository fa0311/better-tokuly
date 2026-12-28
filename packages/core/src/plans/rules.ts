import { plans } from "@tokuly/api";
import * as v from "valibot";
import { protoItemsRule } from "../proto-rules";
import { webAddressRule } from "../text-rules";

/**
 * The rules of the date poll and plan forms as they check them before
 * sending: the server's (plans `polls.rs`, `plan.rs`, `input.rs`), with its
 * reasons as the messages; plans' proto has none of these (they are counted
 * in graphemes of the cleaned text).
 * Lengths count graphemes of the text as stored (control characters
 * dropped, trimmed; one-line texts with line breaks as spaces).
 */

export const POLL_TITLE_MAX = 80;
export const POLL_DESCRIPTION_MAX = 1000;
const DEADLINE_DAYS_MAX = 366;

/** Text as the server stores it (`input::clean`). */
function cleaned(text: string, multiline: boolean): string {
  return text
    .replace(/[\n\t]/g, (c) => (c === "\n" && multiline ? "\n" : " "))
    .replace(/[^\P{Cc}\n]/gu, "")
    .trim();
}

export const pollTitleRule = v.pipe(
  v.string(),
  v.transform((text) => cleaned(text, false)),
  v.minGraphemes(1, "TITLE_REQUIRED"),
  v.maxGraphemes(POLL_TITLE_MAX, "TITLE_TOO_LONG"),
);

export const pollDescriptionRule = v.pipe(
  v.string(),
  v.transform((text) => cleaned(text, true)),
  v.maxGraphemes(POLL_DESCRIPTION_MAX, "DESCRIPTION_TOO_LONG"),
);

/** The candidates the picked days (and times) make, by `CreatePollRequest.slots`'s rules (1–30). */
export const pollSlotsRule = protoItemsRule(plans.CreatePollRequestSchema, "slots");

/** Which field a refusal of a poll's texts and deadline is about. */
export const POLL_EDIT_FIELD_OF_REASON = {
  TITLE_REQUIRED: "title",
  TITLE_TOO_LONG: "title",
  DESCRIPTION_TOO_LONG: "description",
  DEADLINE_INVALID: "deadline",
} as const;

/** The same of a new poll, whose candidates are a field. */
export const POLL_FIELD_OF_REASON = {
  ...POLL_EDIT_FIELD_OF_REASON,
  SLOTS_REQUIRED: "days",
  TOO_MANY_SLOTS: "days",
  SLOT_INVALID: "days",
  SLOT_DUPLICATE: "days",
} as const;

/** No deadline, or one after `now` and within a year (ms since epoch). */
export function pollDeadlineRule(now: number) {
  return v.pipe(
    v.optional(v.number()),
    v.check(
      (at) => at === undefined || (at > now && at <= now + DEADLINE_DAYS_MAX * 86_400_000),
      "DEADLINE_INVALID",
    ),
  );
}

// ── A plan (plans `plan.rs`) ──

export const PLAN_TITLE_MAX = 100;
export const PLAN_DESCRIPTION_MAX = 3000;
export const PLACE_NAME_MAX = 100;
export const PLACE_ADDRESS_MAX = 200;
export const CAPACITY_MAX = 100_000;
export const CANCEL_REASON_MAX = 300;
const ONLINE_URL_MAX_BYTES = 500;

/** A one-line text of at most `max` graphemes as stored (`input::line`); empty is fine. */
const line = (max: number, reason: string) =>
  v.pipe(
    v.string(),
    v.transform((text) => cleaned(text, false)),
    v.maxGraphemes(max, reason),
  );

export const planTitleRule = v.pipe(
  v.string(),
  v.transform((text) => cleaned(text, false)),
  v.minGraphemes(1, "TITLE_REQUIRED"),
  v.maxGraphemes(PLAN_TITLE_MAX, "TITLE_TOO_LONG"),
);

export const planDescriptionRule = v.pipe(
  v.string(),
  v.transform((text) => cleaned(text, true)),
  v.maxGraphemes(PLAN_DESCRIPTION_MAX, "DESCRIPTION_TOO_LONG"),
);

export const placeNameRule = line(PLACE_NAME_MAX, "PLACE_INVALID");
export const placeAddressRule = line(PLACE_ADDRESS_MAX, "PLACE_INVALID");

/** Where an online plan is; it may be added later. */
export const onlineUrlRule = webAddressRule({
  reason: "URL_INVALID",
  maxBytes: ONLINE_URL_MAX_BYTES,
});

/** The same, where something must be written. */
const requiredLine = (max: number, missing: string, tooLong: string) =>
  v.pipe(
    v.string(),
    v.transform((text) => cleaned(text, false)),
    v.minGraphemes(1, missing),
    v.maxGraphemes(max, tooLong),
  );

/** Empty for no limit, or a whole number of people from 1 to 100,000 (`capacity`). */
export const capacityRule = v.pipe(
  v.string(),
  v.trim(),
  v.check(
    (text) =>
      text === "" || (/^\d+$/.test(text) && Number(text) >= 1 && Number(text) <= CAPACITY_MAX),
    "CAPACITY_INVALID",
  ),
);

/** Which field a refusal of a plan is about. */
export const PLAN_FIELD_OF_REASON = {
  TITLE_REQUIRED: "title",
  TITLE_TOO_LONG: "title",
  DESCRIPTION_TOO_LONG: "description",
  TIME_INVALID: "date",
  PLACE_INVALID: "placeName",
  CAPACITY_INVALID: "capacity",
  URL_INVALID: "onlineUrl",
} as const;

export const CHECK_IN_DIGITS = 6;
/** The code shown where people meet. */
export const checkInCodeRule = v.pipe(
  v.string(),
  v.trim(),
  v.regex(/^\d*$/, "CODE_INVALID"),
  v.length(CHECK_IN_DIGITS, "CODE_INVALID"),
);

// ── What people write around a plan ──

export const CHECKLIST_TEXT_MAX = 100;
export const EXPENSE_TITLE_MAX = 80;
/** With an answer to a plan or a poll (`participants.rs`, `polls.rs`). */
export const ANSWER_COMMENT_MAX = 140;
export const COUNTDOWN_TITLE_MAX = 60;
export const ANNIVERSARY_TITLE_MAX = 40;

export const checklistTextRule = requiredLine(CHECKLIST_TEXT_MAX, "TEXT_REQUIRED", "TEXT_TOO_LONG");
/** Which field a refusal of an item of the checklist is about. */
export const CHECKLIST_FIELD_OF_REASON = { TEXT_REQUIRED: "text", TEXT_TOO_LONG: "text" } as const;

export const expenseTitleRule = requiredLine(EXPENSE_TITLE_MAX, "TITLE_REQUIRED", "TITLE_TOO_LONG");
/** Which field a refusal of an expense is about. */
export const EXPENSE_FIELD_OF_REASON = {
  TITLE_REQUIRED: "title",
  TITLE_TOO_LONG: "title",
  AMOUNT_INVALID: "amount",
  SHARES_REQUIRED: "included",
  SHARES_INVALID: "included",
} as const;
export const answerCommentRule = line(ANSWER_COMMENT_MAX, "COMMENT_TOO_LONG");
/** Which field a refusal of an answer to a poll is about. */
export const POLL_ANSWER_FIELD_OF_REASON = { COMMENT_TOO_LONG: "comment" } as const;
/** Which field a refusal of a poll's decision is about. */
export const POLL_FINALIZE_FIELD_OF_REASON = { PLACE_INVALID: "place" } as const;

export const countdownTitleRule = requiredLine(
  COUNTDOWN_TITLE_MAX,
  "TITLE_REQUIRED",
  "TITLE_TOO_LONG",
);
/** Which field a refusal of a countdown is about. */
export const COUNTDOWN_FIELD_OF_REASON = {
  TITLE_REQUIRED: "title",
  TITLE_TOO_LONG: "title",
  DATE_INVALID: "date",
  SHARED_WITH_REQUIRED: "sharedWith",
} as const;

/** Empty for the name the counter has by itself. */
export const anniversaryTitleRule = line(ANNIVERSARY_TITLE_MAX, "TITLE_TOO_LONG");

/** The day something started (`YYYY-MM-DD`): `today` or before; empty is fine unless `required`. */
export const startedDayRule = (today: string, required = false) =>
  v.pipe(
    v.string(),
    v.check((day) => (day === "" ? !required : day <= today), "DATE_INVALID"),
  );

/** Which field a refusal of the day something started is about. */
export const STARTED_DAY_FIELD_OF_REASON = { DATE_INVALID: "startDate" } as const;

// ── ひま！ (`free.rs`) ──

export const FREE_NOTE_MAX = 60;
export const FREE_AREA_MAX = 40;
/** あそぼ！ with a few words. */
export const FREE_ANSWER_MAX = 100;

export const freeNoteRule = line(FREE_NOTE_MAX, "NOTE_TOO_LONG");
export const freeAreaRule = line(FREE_AREA_MAX, "AREA_NAME_TOO_LONG");
export const freeAnswerRule = line(FREE_ANSWER_MAX, "MESSAGE_TOO_LONG");

/** Which field a refusal of a ひま is about. */
export const FREE_FIELD_OF_REASON = {
  NOTE_TOO_LONG: "note",
  AREA_NAME_TOO_LONG: "areaName",
  WINDOW_INVALID: "until",
} as const;

/** Why a plan is called off, when somebody says. */
export const cancelReasonRule = line(CANCEL_REASON_MAX, "REASON_TOO_LONG");
