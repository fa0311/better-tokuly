import { chat, type SessionState } from "@tokuly/api";
import { isSecret } from "@tokuly/core/chat";
import { readStorage, recordOf } from "@tokuly/core/stored";
import { secretTalksHere } from "@tokuly/secret-talk/idb";
import * as v from "valibot";
import { useSessionStore } from "#/stores/session";
import { api } from "./api";
import { type Draft, holdUndecided, readAll, takeUndecided, writeAll } from "./drafts";
import { inTime } from "./kept-db";

/**
 * Drafts as the web kept them up to 0.3.0-rc.11, in `localStorage`: a talk's in an entry of its own,
 * `tokuly.chat.draft.<account>.<conversation>`, the notes' in `tokuly.notes.drafts.<account>`. From rc.9 on
 * the first held what was typed in a secret talk too, in the clear and without saying so. Loaded by
 * `stores/session` only where there are any.
 */
const TALKS = "tokuly.chat.draft.";
const NOTES = "tokuly.notes.drafts.";

const NoteBefore = v.looseObject({ text: v.string(), savedAt: v.fallback(v.number(), 0) });

/**
 * Takes the old entries of every account of this browser away at once, whoever is signed in: the notes' are
 * put where drafts are now, a talk's words are held in memory (`holdUndecided`) until its kind is known. The
 * page does not wait for that (`settled`).
 */
export function takeOverDrafts(): { settled: Promise<void> } {
  const talks = new Map<string, string[]>();
  try {
    const { localStorage } = window;
    for (const name of Object.keys(localStorage)) {
      if (name.startsWith(NOTES)) {
        const userId = name.slice(NOTES.length);
        const notes = readStorage(() => localStorage, name, recordOf(NoteBefore)) ?? {};
        localStorage.removeItem(name);
        carryOver(
          userId,
          Object.entries(notes).map(([key, { text, savedAt, ...set }]) => [
            `note:${key}`,
            { text, savedAt, set },
          ]),
        );
      } else if (name.startsWith(TALKS)) {
        const [userId = "", conversationId = ""] = name.slice(TALKS.length).split(".");
        const text = localStorage.getItem(name);
        localStorage.removeItem(name);
        if (!text) continue;
        holdUndecided(userId, conversationId, text);
        talks.set(userId, [...(talks.get(userId) ?? []), conversationId]);
      }
    }
  } catch {
    // Storage is blocked: there is nothing to take over.
  }
  return { settled: settle(talks) };
}

/** Puts drafts in the store; what was typed there since is newer. */
function carryOver(userId: string, drafts: [key: string, Draft][]): void {
  if (drafts.length > 0) writeAll(userId, { ...Object.fromEntries(drafts), ...readAll(userId) });
}

async function settle(talks: ReadonlyMap<string, readonly string[]>): Promise<void> {
  if (talks.size === 0) return;
  await Promise.all(
    [...talks].map(async ([userId, ids]) => {
      const here = await secretsHere(userId);
      const state = await sessionKnown();
      const signedIn = state.status === "signedIn" ? state.me.user?.id : undefined;
      const kinds = await Promise.all(
        ids.map(async (id) =>
          here.talks?.has(id) ? "secret" : userId === signedIn ? await kindOf(id) : "unknown",
        ),
      );
      // Nobody says of what is still unknown: an account that never opened a secret talk in this browser wrote
      // none of it in one. Any other's may be, and is written down only if the talk is opened and is ordinary.
      const ordinary = ids.filter(
        (_, at) => kinds[at] === "ordinary" || (kinds[at] === "unknown" && here.none),
      );
      carryOver(
        userId,
        ordinary.flatMap((id) => {
          const text = takeUndecided(userId, id);
          return text ? [[id, { text, savedAt: 0 }]] : [];
        }),
      );
    }),
  );
}

/** Who is signed in, once that is known, or known not to be found out in this start. */
function sessionKnown(): Promise<SessionState> {
  const known = (state: SessionState) => state.status !== "unknown" || Boolean(state.unanswered);
  return new Promise((resolve) => {
    const { state } = useSessionStore.getState();
    if (known(state)) return resolve(state);
    const stop = useSessionStore.subscribe(({ state }) => {
      if (!known(state)) return;
      stop();
      resolve(state);
    });
  });
}

/** The secret talks this browser knows of an account; `none`: it opened none here, for certain. */
async function secretsHere(userId: string) {
  const answer = await inTime(secretTalksHere(userId).then((talks) => ({ talks })));
  return { talks: answer?.talks, none: answer !== undefined && answer.talks === undefined };
}

/** What the server says of a talk of the account signed in. The chat's list leaves out hidden ones; this does not. */
const kindOf = (conversationId: string): Promise<"secret" | "ordinary" | "unknown"> =>
  api()
    .service(chat.ConversationService)
    .getConversation({ conversationId })
    .then(
      ({ conversation }) =>
        conversation ? (isSecret(conversation) ? "secret" : "ordinary") : "unknown",
      () => "unknown",
    );
