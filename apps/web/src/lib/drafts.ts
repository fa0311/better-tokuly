import { DRAFTS_MAX, draftKey, staysInMemory, writtenBefore } from "@tokuly/core/drafts";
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
const inMemory = new Map<string, string>();
const memoryKey = (userId: string, key: string) => `${userId} ${key}`;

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

/** The words kept under `key`; empty when there are none, or nobody is signed in. */
export function loadDraft(userId: string | undefined, key: string): string {
  if (!userId) return "";
  if (staysInMemory(key)) {
    // `./drafts-take-over` found no sign of a secret talk here, and this is one: its old words leave now.
    const { [writtenBefore(key)]: old, ...others } = readAll(userId);
    if (old) {
      writeAll(userId, others);
      inMemory.set(memoryKey(userId, key), old.text);
    }
    return inMemory.get(memoryKey(userId, key)) ?? "";
  }
  const kept = readAll(userId)[key]?.text;
  if (kept !== undefined) return kept;
  const held = memoryKey(userId, draftKey.talk(key, true));
  const undecided = inMemory.get(held);
  if (undecided === undefined) return "";
  inMemory.delete(held);
  saveDraft(userId, key, undecided);
  return undecided;
}

/**
 * Holds what may be a secret talk's words (`./drafts-take-over`) as such a talk's are, until the talk is opened:
 * whoever opens it knows its kind, and an ordinary one's are stored again.
 */
export const holdUndecided = (userId: string, conversationId: string, text: string) =>
  inMemory.set(memoryKey(userId, draftKey.talk(conversationId, true)), text);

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
export const forgetDraftsInMemory = () => inMemory.clear();
