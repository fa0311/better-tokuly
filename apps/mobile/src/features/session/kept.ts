import {
  type PersistedClient,
  type Persister,
  persistQueryClientRestore,
  persistQueryClientSubscribe,
} from "@tanstack/query-persist-client-core";
import type { QueryClient } from "@tanstack/react-query";
import type { RememberedAccount, SessionState } from "@tokuly/api";
import {
  decodeKept,
  encodeKept,
  fromKeptText,
  KEPT_GC_MS,
  KEPT_MAX_AGE_MS,
  KEPT_VERSION,
  type KeptClient,
  keptPrefixes,
  shouldKeep,
  toKeptText,
} from "@tokuly/core/query";
import { AppState } from "react-native";
import { SERVER_URL, serverScope } from "#/lib/config";
import { keepOnly, readKept, removeKept, writeKept } from "#/platform/kept";

/**
 * What the device keeps of the accounts signed in here, so that a start shows what was last
 * seen before the network answers, and at all without one:
 *
 * - who is signed in (`<server>.active`: the account as the server last described it), for
 *   `Session.restore` to start as when the server cannot be reached;
 * - each account's last lists (`<server>.<session>.cache`: the queries `@tokuly/core/query`
 *   names, shortened), restored into its query cache before its screens draw;
 * - each account's chat messages still on their way (`<server>.<session>.outbox`: text the
 *   server never got, `#/features/chat/outbox`), sent when the app runs again;
 * - each account's chat drafts (`<server>.<session>.drafts`: what was typed in a conversation
 *   and not sent, `#/features/chat/drafts`), back in the field when the conversation opens;
 * - each account's agreements to send text to an AI service (`<server>.<session>.agreed`: which
 *   services, `#/features/chat/assist-consent`), so that it is asked once;
 * - whom each account showed its last ひま to (`<server>.<session>.free`,
 *   `#/features/plans/free/data`), where the next one starts.
 *
 * An account's files are its own: another account never reads them (the name carries the
 * session), and they are removed when it signs out here, when the server ends its session, and
 * at the next start when it left some other way. What realtime takes out of the cache (a block,
 * a deleted message) is out of the next write, a few seconds later.
 */

const scope = () => serverScope(SERVER_URL);
const activeName = () => `${scope()}.active`;
const cacheName = (sessionId: string) => `${scope()}.${sessionId}.cache`;
const outboxName = (sessionId: string) => `${scope()}.${sessionId}.outbox`;
const draftsName = (sessionId: string) => `${scope()}.${sessionId}.drafts`;
const agreedName = (sessionId: string) => `${scope()}.${sessionId}.agreed`;
const freeName = (sessionId: string) => `${scope()}.${sessionId}.free`;
/** The endings of an account's own files. */
const ACCOUNT_FILES = [".cache", ".outbox", ".drafts", ".free", ".agreed"];

/** The cache is written at most this often, and when the app leaves the screen. */
const WRITE_EVERY_MS = 3_000;

/** The session whose files may be written: the one signed in on this device now. */
let active: string | null = null;

/**
 * Follows the session the app is bound to (every state it goes through, and the state of a new
 * one when the app starts over): signed in, who it is is kept; signed out after that (here, or
 * by the server), what was kept of the account goes. An account that is only set aside (a
 * switch) never passes through "signed out": the next session starts unknown, and its files
 * wait for it, as they do for one that asks for its second factor (`setAside`).
 */
export function rememberSession(state: SessionState): void {
  if (state.status === "signedIn") {
    active = state.sessionId;
    writeKept(activeName(), toKeptText({ me: state.me, sessionId: state.sessionId }));
  } else if (state.status === "signedOut") {
    if (active && !state.setAside) forgetKept(active);
    active = null;
    removeKept(activeName());
  } else {
    active = null;
  }
}

/** Who was signed in when the app last ran, for a start the server cannot answer. */
export async function rememberedAccount(): Promise<RememberedAccount | undefined> {
  const text = await readKept(activeName());
  const kept = text ? (fromKeptText(text) as Partial<RememberedAccount> | undefined) : undefined;
  if (!kept || typeof kept.sessionId !== "string" || !kept.sessionId || !kept.me?.user?.id)
    return undefined;
  return { me: kept.me, sessionId: kept.sessionId };
}

/** An account set aside on this device signed out: its lists go with it. */
export function forgetKept(sessionId: string): void {
  removeKept(cacheName(sessionId));
  removeKept(outboxName(sessionId));
  removeKept(draftsName(sessionId));
  removeKept(agreedName(sessionId));
  removeKept(freeName(sessionId));
}

/** What the account's outbox last wrote (`writeKeptOutbox`), if anything. */
export function readKeptOutbox(sessionId: string): Promise<string | null> {
  return readKept(outboxName(sessionId));
}

/** Writes the account's outbox, or removes the file when nothing waits (`null`). Only while it is signed in. */
export function writeKeptOutbox(sessionId: string, text: string | null): void {
  if (active !== sessionId) return;
  if (text === null) removeKept(outboxName(sessionId));
  else writeKept(outboxName(sessionId), text);
}

/** What the account's chat drafts last wrote (`writeKeptDrafts`), if anything. */
export function readKeptDrafts(sessionId: string): Promise<string | null> {
  return readKept(draftsName(sessionId));
}

/** Writes the account's chat drafts, or removes the file when there is none (`null`). Only while it is signed in. */
export function writeKeptDrafts(sessionId: string, text: string | null): void {
  if (active !== sessionId) return;
  if (text === null) removeKept(draftsName(sessionId));
  else writeKept(draftsName(sessionId), text);
}

/** The AI services the account agreed to send text to, as `writeKeptAgreements` last wrote them. */
export function readKeptAgreements(sessionId: string): Promise<string | null> {
  return readKept(agreedName(sessionId));
}

/** Writes the AI services the account agreed to. Only while it is signed in. */
export function writeKeptAgreements(sessionId: string, text: string): void {
  if (active === sessionId) writeKept(agreedName(sessionId), text);
}

/** Whom the account showed its last ひま to (`writeKeptFreeAudience`), if kept. */
export function readKeptFreeAudience(sessionId: string): Promise<string | null> {
  return readKept(freeName(sessionId));
}

/** Writes the audience of the account's last ひま, or removes the file (`null`: the friends). Only while it is signed in. */
export function writeKeptFreeAudience(sessionId: string, text: string | null): void {
  if (active !== sessionId) return;
  if (text === null) removeKept(freeName(sessionId));
  else writeKept(freeName(sessionId), text);
}

/**
 * At a start: removes this server's files of sessions that are no longer on the device
 * (`sessionIds`: the one in use and the ones set aside). Other servers' files wait for the app
 * to come back to them, as their accounts do.
 */
export function sweepKept(sessionIds: ReadonlySet<string>): void {
  const prefix = `${scope()}.`;
  keepOnly((name) => {
    if (!name.startsWith(prefix)) return true;
    const rest = name.slice(prefix.length);
    if (rest === "active") return sessionIds.size > 0;
    const ending = ACCOUNT_FILES.find((item) => rest.endsWith(item));
    return ending !== undefined && sessionIds.has(rest.slice(0, -ending.length));
  });
}

export interface Keeping {
  /** Settles once what was kept is in the cache (or there was nothing). */
  restored: Promise<void>;
  /** Ends the writing; what was not written yet is dropped. */
  stop(): void;
}

/**
 * Keeps `queryClient` (the account's own) on the device: what was kept is put back first, then
 * every change is written, a little later. Only while the account is the one signed in: after
 * it signed out nothing is written again, whatever is still on its way.
 */
export function keepQueries(
  queryClient: QueryClient,
  account: { sessionId: string; handle: string },
): Keeping {
  const name = cacheName(account.sessionId);
  let pending: PersistedClient | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const write = () => {
    if (timer) clearTimeout(timer);
    timer = undefined;
    const client = pending;
    pending = undefined;
    if (!client || stopped || active !== account.sessionId) return;
    const text = encodeKept(client as KeptClient);
    if (text) writeKept(name, text);
    else removeKept(name);
  };

  const persister: Persister = {
    persistClient(client) {
      pending = client;
      timer ??= setTimeout(write, WRITE_EVERY_MS);
    },
    async restoreClient() {
      const text = await readKept(name);
      return text ? decodeKept(text) : undefined;
    },
    removeClient: () => removeKept(name),
  };

  for (const prefix of keptPrefixes(account))
    queryClient.setQueryDefaults(prefix, { gcTime: KEPT_GC_MS });

  const options = { queryClient, persister, buster: KEPT_VERSION, maxAge: KEPT_MAX_AGE_MS };
  let unsubscribe = () => {};
  const restored = persistQueryClientRestore(options)
    .catch(() => {})
    .then(() => {
      if (stopped) return;
      // What was kept is what was last seen, not what is true now: every list is read again
      // when it is shown, the ones that otherwise trust realtime to keep them current too.
      void queryClient.invalidateQueries({ refetchType: "none" });
      unsubscribe = persistQueryClientSubscribe({
        ...options,
        dehydrateOptions: {
          shouldDehydrateQuery: shouldKeep(account),
          shouldDehydrateMutation: () => false,
        },
      });
    });
  // Leaving the screen, the app may not come back: what waits is written now.
  const appState = AppState.addEventListener("change", (state) => {
    if (state !== "active") write();
  });

  return {
    restored,
    stop() {
      stopped = true;
      unsubscribe();
      appState.remove();
      if (timer) clearTimeout(timer);
      pending = undefined;
    },
  };
}
