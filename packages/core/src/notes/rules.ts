import { type common, notes } from "@tokuly/api";
import * as v from "valibot";
import { protoMaxItems } from "../proto-rules";

/**
 * The antenna form: what it holds, and its rules as it checks them before saving: the
 * server's (notes `antennas.rs`), with its reasons as the messages. Words
 * are folded as the server compares them (NFKC, lower case); blank and
 * repeated ones are dropped before counting. Lengths count graphemes, with
 * the byte cap of `text::fits`. Move to the proto (`buf.validate`) with
 * notes' rules.
 */

export const ANTENNA_NAME_MAX = 30;
/** Keyword groups an antenna may have (`AntennaInput.keywords`). */
export const KEYWORD_GROUPS_MAX = protoMaxItems(notes.AntennaInputSchema, "keywords");
export const WORDS_PER_GROUP_MAX = 5;
export const EXCLUDE_WORDS_MAX = 10;
export const WORD_MAX = 50;
/** A keyword that collects notes has at least two characters; an excluded word may have one. */
export const KEYWORD_MIN = 2;
export const ANTENNA_USERS_MAX = 50;
const BYTES_PER_CHAR = 40;

/** Words as typed in one field: split on blank space, duplicates once. */
export function splitWords(text: string): string[] {
  return [...new Set(text.split(/\s+/u).filter(Boolean))];
}

/** A word as the server compares it (`antennas::fold`). */
const fold = (word: string) => word.normalize("NFKC").toLowerCase();

/** The words of one field as the server keeps them: folded, each once. */
const foldedWords = (text: string) => [...new Set(splitWords(text).map(fold))];

/** At most `max` graphemes and 40 bytes each (`text::fits`). */
const fits = (max: number, reason: string) =>
  [v.maxGraphemes(max, reason), v.maxBytes(max * BYTES_PER_CHAR, reason)] as const;

/** The name: one line (line breaks become spaces), 1–30 characters, control characters dropped. */
export const antennaNameRule = v.pipe(
  v.string(),
  v.transform((text) =>
    text
      .replace(/[^\P{Cc}\n]/gu, "")
      .trim()
      .replaceAll("\n", " "),
  ),
  v.minGraphemes(1, "INVALID_NAME"),
  ...fits(ANTENNA_NAME_MAX, "INVALID_NAME"),
);

/** One field of words: each `min`–50 characters, at most `max` of them. */
function wordsRule(max: number, min: number) {
  const word = v.pipe(
    v.string(),
    v.minGraphemes(min, "INVALID_KEYWORDS"),
    ...fits(WORD_MAX, "INVALID_KEYWORDS"),
  );
  return v.pipe(
    v.string(),
    v.transform(foldedWords),
    v.array(word),
    v.maxLength(max, "INVALID_KEYWORDS"),
  );
}

/** A group of keywords (all of them must appear in a note). */
export const keywordGroupRule = wordsRule(WORDS_PER_GROUP_MAX, KEYWORD_MIN);

/** The words a note must not have. */
export const excludeWordsRule = wordsRule(EXCLUDE_WORDS_MAX, 1);

/** The accounts of an antenna of accounts: 1–50. */
export const antennaUsersRule = v.pipe(
  v.array(v.unknown()),
  v.minLength(1, "INVALID_USERS"),
  v.maxLength(ANTENNA_USERS_MAX, "INVALID_USERS"),
);

/** The keyword groups that are not empty, as the server keeps them. */
export const keywordGroupsOf = (groups: string[]) =>
  groups.map(foldedWords).filter((words) => words.length > 0);

/** What the form holds while an antenna is written: each field of words as it was typed. */
export interface AntennaDraft {
  name: string;
  /** One text per keyword group; at least one, which may be empty. */
  groups: string[];
  exclude: string;
  source: notes.AntennaSource;
  listId: string;
  users: common.UserSummary[];
  withReplies: boolean;
  mediaOnly: boolean;
  notify: boolean;
}

/** The form as it opens: a new antenna, or the one being changed. */
export const antennaDraft = (antenna?: notes.Antenna): AntennaDraft => ({
  name: antenna?.name ?? "",
  groups: antenna?.keywords.length ? antenna.keywords.map((group) => group.words.join(" ")) : [""],
  exclude: antenna?.excludeWords.join(" ") ?? "",
  source: antenna?.source || notes.AntennaSource.EVERYONE,
  listId: antenna?.listId ?? "",
  users: antenna?.users ?? [],
  withReplies: antenna?.withReplies ?? false,
  mediaOnly: antenna?.mediaOnly ?? false,
  notify: antenna?.notify ?? false,
});

/** The form as it is sent: a list or accounts only with the source that reads them. */
export const antennaInput = (draft: AntennaDraft) => ({
  name: draft.name,
  keywords: keywordGroupsOf(draft.groups).map((words) => ({ words })),
  excludeWords: splitWords(draft.exclude),
  source: draft.source,
  listId: draft.source === notes.AntennaSource.LIST ? draft.listId : "",
  userIds: draft.source === notes.AntennaSource.USERS ? draft.users.map((user) => user.id) : [],
  withReplies: draft.withReplies,
  mediaOnly: draft.mediaOnly,
  notify: draft.notify,
});

/**
 * Whether the antenna still needs a keyword: notes from everyone or from those followed are
 * narrowed by keywords; a list or chosen accounts narrow them already.
 */
export const antennaNeedsKeyword = ({
  source,
  groups,
}: Pick<AntennaDraft, "source" | "groups">): boolean =>
  (source === notes.AntennaSource.EVERYONE || source === notes.AntennaSource.FOLLOWING) &&
  keywordGroupsOf(groups).length === 0;

/** Which field a refusal of the server belongs under. */
export const ANTENNA_FIELD_OF_REASON = {
  INVALID_NAME: "name",
  INVALID_USERS: "users",
  LIST_NOT_FOUND: "listId",
} as const;
