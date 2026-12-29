import { readStorage, recordOf } from "@tokuly/core/stored";
import { hasSecretDatabase } from "@tokuly/secret-talk/idb";
import * as v from "valibot";
import { type Draft, holdUndecided, readAll, writeAll } from "./drafts";
import { NOTES, TALKS } from "./drafts-before";
import { inTime } from "./kept-db";

const NoteBefore = v.looseObject({ text: v.string(), savedAt: v.fallback(v.number(), 0) });

/**
 * Puts the old drafts (`names`: their entries) where drafts are now and takes the entries away. Opening a
 * secret talk made its account a database here (`hasSecretDatabase`). Without one an account's talks are
 * ordinary. With one, or where the browser does not say, any of them may be secret, so none of their words
 * stays in the storage (`holdUndecided`).
 */
export async function takeOver(names: readonly string[]): Promise<void> {
  const accounts = [...new Set(names.map(accountOf))];
  await Promise.all(
    accounts.map((userId) =>
      takeOverOf(
        userId,
        names.filter((name) => accountOf(name) === userId),
      ),
    ),
  );
}

const accountOf = (name: string) =>
  name.slice((name.startsWith(TALKS) ? TALKS : NOTES).length).split(".")[0] ?? "";

async function takeOverOf(userId: string, entries: readonly string[]): Promise<void> {
  const maySecret = (await inTime(hasSecretDatabase(userId))) !== false;
  const found: Record<string, Draft> = {};
  try {
    const { localStorage } = window;
    const notes = readStorage(() => localStorage, NOTES + userId, recordOf(NoteBefore)) ?? {};
    for (const [key, { text, savedAt, ...set }] of Object.entries(notes))
      found[`note:${key}`] = { text, savedAt, set };
    const talk = `${TALKS}${userId}.`;
    for (const name of entries) {
      const text = name.startsWith(talk) ? localStorage.getItem(name) : null;
      localStorage.removeItem(name);
      if (!text) continue;
      const conversationId = name.slice(talk.length);
      if (maySecret) holdUndecided(userId, conversationId, text);
      else found[conversationId] = { text, savedAt: 0 };
    }
    if (Object.keys(found).length > 0) writeAll(userId, { ...found, ...readAll(userId) });
  } catch {
    // Storage is blocked: there is nothing to take over.
  }
}
