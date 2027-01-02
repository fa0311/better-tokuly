import { DRAFTS_MAX, staysInMemory, writtenBefore } from "@tokuly/core/drafts";
import { readStorage, recordOf } from "@tokuly/core/stored";
import * as v from "valibot";

/**
 * What was typed but not sent, per account and per thing written to or answered (`draftKey` of
 * `@tokuly/core/drafts`), as the app's `features/session/drafts`. Drafts are a client-side concern: they
 * live in this browser's storage and nowhere else. They belong to the account that typed them: the
 * storage key names it, and signing out removes them. `useDraft` is what a field uses.
 */
export interface Draft {
  text: string;
  /** What was set beside the words (a note's audience): whoever keeps it reads it. */
  set?: unknown;
  /** When it was last changed (epoch ms): the oldest ones make room for new ones. */
  savedAt: number;
}

const DraftSchema: v.GenericSchema<unknown, Draft> = v.object({
  text: v.string(),
  set: v.optional(v.unknown()),
  savedAt: v.fallback(v.number(), 0),
});

const storageKey = (userId: string) => `tokuly.drafts.${userId}`;

/** Drafts of secret talks, by account and key: they go with the page. */
export const inMemory = new Map<string, string>();
/**
 * Words an older version wrote down for a talk without saying whether it is a secret one (`./drafts-before`),
 * by account and conversation, until that is known: from the server, or from the talk being opened.
 */
const undecided = new Map<string, string>();
export const memoryKey = (userId: string, key: string) => `${userId} ${key}`;

const followers = new Set<() => void>();
/** Runs `listener` whenever a draft changed (`useKept` of `./use-draft`). Returns what ends it. */
export function onDraftsChange(listener: () => void): () => void {
  followers.add(listener);
  return () => void followers.delete(listener);
}
/** To be called after drafts were changed, never by a read: it happens while a component draws. */
export function draftsChanged(): void {
  for (const listener of [...followers]) listener();
}

export function readAll(userId: string): Record<string, Draft> {
  return readStorage(() => window.localStorage, storageKey(userId), recordOf(DraftSchema)) ?? {};
}

export function writeAll(userId: string, drafts: Record<string, Draft>): void {
  const newestFirst = Object.entries(drafts).sort(([, a], [, b]) => b.savedAt - a.savedAt);
  try {
    if (newestFirst.length === 0) window.localStorage.removeItem(storageKey(userId));
    else
      window.localStorage.setItem(
        storageKey(userId),
        JSON.stringify(Object.fromEntries(newestFirst.slice(0, DRAFTS_MAX))),
      );
  } catch {
    // Storage is full or blocked: the draft simply does not survive a reload.
  }
}

/**
 * The words kept under `key`; empty when there are none, or nobody is signed in. For what happens later:
 * a component follows them with `useDraft`.
 */
export function loadDraft(userId: string | undefined, key: string): string {
  if (!userId) return "";
  if (staysInMemory(key)) {
    // `./drafts-before` found no sign of a secret talk here, and this is one: its old words leave now.
    const { [writtenBefore(key)]: old, ...others } = readAll(userId);
    if (old) writeAll(userId, others);
    const words = old?.text ?? takeUndecided(userId, writtenBefore(key));
    if (words) inMemory.set(memoryKey(userId, key), words);
    return inMemory.get(memoryKey(userId, key)) ?? "";
  }
  const kept = readAll(userId)[key]?.text;
  if (kept !== undefined) return kept;
  const words = takeUndecided(userId, key) ?? "";
  if (words) keep(userId, key, words);
  return words;
}

/** Holds the words of a talk whose kind is not known, in memory as a secret one's are. */
export const holdUndecided = (userId: string, conversationId: string, text: string) =>
  undecided.set(memoryKey(userId, conversationId), text);

/** The words held for a talk whose kind is known now, if nobody took them yet. */
export function takeUndecided(userId: string, conversationId: string): string | undefined {
  const key = memoryKey(userId, conversationId);
  const text = undecided.get(key);
  undecided.delete(key);
  return text;
}

/** Whether anything is kept for the account, in memory too. */
export const hasDrafts = (userId: string): boolean =>
  inMemory.size > 0 || undecided.size > 0 || Object.keys(readAll(userId)).length > 0;

/** What was set beside the words kept under `key`. */
export const loadDraftSet = (userId: string, key: string): unknown => readAll(userId)[key]?.set;

/** Keeps `text` under `key`, with what is `set` for it; nothing but spaces takes the draft away. */
export function saveDraft(
  userId: string | undefined,
  key: string,
  text: string,
  set?: unknown,
): void {
  if (!userId) return;
  keep(userId, key, text, set);
  draftsChanged();
}

/** Takes the draft under `key` away if it still says `text`: words typed since stay. */
export function dropDraft(userId: string | undefined, key: string, text: string): void {
  if (!userId) return;
  const kept = staysInMemory(key)
    ? inMemory.get(memoryKey(userId, key))
    : readAll(userId)[key]?.text;
  if (kept?.trim() === text.trim()) saveDraft(userId, key, "");
}

function keep(userId: string, key: string, text: string, set?: unknown): void {
  if (staysInMemory(key)) {
    if (text.trim()) inMemory.set(memoryKey(userId, key), text);
    else inMemory.delete(memoryKey(userId, key));
    return;
  }
  const { [key]: before, ...others } = readAll(userId);
  if (!text.trim()) {
    if (before) writeAll(userId, others);
    return;
  }
  writeAll(userId, { ...others, [key]: { text, set: set ?? before?.set, savedAt: Date.now() } });
}

/** Forgets the drafts in memory: the account left. Its stored ones go with the rest of its storage. */
export function forgetDraftsInMemory(): void {
  inMemory.clear();
  undecided.clear();
  draftsChanged();
}
