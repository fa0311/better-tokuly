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
 *   names, shortened), restored into its query cache before its screens draw.
 *
 * An account's files are its own: another account never reads them (the name carries the
 * session), and they are removed when it signs out here, when the server ends its session, and
 * at the next start when it left some other way. What realtime takes out of the cache (a block,
 * a deleted message) is out of the next write, a few seconds later.
 */

const scope = () => serverScope(SERVER_URL);
const activeName = () => `${scope()}.active`;
const cacheName = (sessionId: string) => `${scope()}.${sessionId}.cache`;

/** The cache is written at most this often, and when the app leaves the screen. */
const WRITE_EVERY_MS = 3_000;

/** The session whose files may be written: the one signed in on this device now. */
let active: string | null = null;

/**
 * Follows the session the app is bound to (every state it goes through, and the state of a new
 * one when the app starts over): signed in, who it is is kept; signed out after that (here, or
 * by the server), what was kept of the account goes. An account that is only set aside (a
 * switch) never passes through "signed out": the next session starts unknown, and its files
 * wait for it.
 */
export function rememberSession(state: SessionState): void {
  if (state.status === "signedIn") {
    active = state.sessionId;
    writeKept(activeName(), toKeptText({ me: state.me, sessionId: state.sessionId }));
  } else if (state.status === "signedOut") {
    if (active) removeKept(cacheName(active));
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
    return rest.endsWith(".cache") && sessionIds.has(rest.slice(0, -".cache".length));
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
