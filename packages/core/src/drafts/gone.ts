import { draftKey, staysInMemory, writtenBefore } from ".";

/** What a client can learn is gone for good, with what was being written to it. */
export type DraftedKind =
  "talk" | "message" | "comment" | "thread" | "reply" | "note" | "story" | "moment";

const CHANGES = /^change:message:([^:]+):/;

/** The key as it is outside a secret talk: what it is of reads the same in both. */
const open = (key: string) => (staysInMemory(key) ? writtenBefore(key) : key);

/** The talk a draft is of: what is written to it, or new words for a message in it. */
export function talkOf(key: string): string | undefined {
  const bare = open(key);
  return bare.includes(":") ? CHANGES.exec(bare)?.[1] : bare;
}

const ABOUT: Record<DraftedKind, (key: string, id: string) => boolean> = {
  talk: (key, id) => talkOf(key) === id,
  message: (key, id) => CHANGES.test(open(key)) && key.endsWith(`:${id}`),
  comment: (key, id) =>
    key === draftKey.comment({ type: 0, id: "" }, { id }) || key === draftKey.change("comment", id),
  thread: (key, id) => key === draftKey.thread(id),
  reply: (key, id) => key === draftKey.change("reply", id),
  note: (key, id) =>
    key === draftKey.note({ replyTo: { id } }) || key === draftKey.note({ quote: { id } }),
  story: (key, id) => key === draftKey.passing("story", id),
  moment: (key, id) => key === draftKey.passing("moment", id),
};

const NOTES = /^note:(?:reply|quote):(.+)$/;

/** The notes that drafts answer or quote, each once, in the order of the keys. */
export const notesOf = (keys: readonly string[]): string[] => [
  ...new Set(keys.map((key) => NOTES.exec(key)?.[1]).filter((id) => id !== undefined)),
];

/**
 * Whether a draft answers, or changes, the thing named: it goes when that is gone for good, as nobody
 * could open it to find the words. What only left public view (held for a review, hidden by the staff)
 * may come back, and keeps them.
 */
export const isAbout = (key: string, kind: DraftedKind, id: string): boolean =>
  ABOUT[kind](key, id);
