import type { QueryClient } from "@tanstack/query-core";
import {
  type PersistedClient,
  type Persister,
  persistQueryClientRestore,
  persistQueryClientSubscribe,
} from "@tanstack/query-persist-client-core";
import {
  decodeKept,
  encodeKept,
  KEPT_GC_MS,
  KEPT_MAX_AGE_MS,
  KEPT_VERSION,
  type KeptClient,
  keptPrefixes,
  shouldKeep,
} from "./persist";

/** The cache is written at most this often, and when the app leaves the screen. */
export const KEPT_WRITE_EVERY_MS = 3_000;

/**
 * Where an app keeps one account's copy, and when it may: each app's own (a file, IndexedDB).
 * None of these throws; a copy that cannot be read is none.
 */
export interface KeptPlace {
  read(): Promise<string | null>;
  write(text: string): void;
  remove(): void;
  /** Whether the account is still the one signed in here: after it signed out nothing is written. */
  mayWrite(): boolean;
  /** Calls `flush` when the app may not come back (it leaves the screen); returns the unsubscribe. */
  onLeave(flush: () => void): () => void;
}

export interface Keeping {
  /** Settles once what was kept is in the cache (or there was nothing). */
  restored: Promise<void>;
  /** Ends the writing; what was not written yet is dropped. */
  stop(): void;
}

/**
 * Keeps `queryClient` (the account's own) in `place`: what was kept is put back first, then
 * every change is written, a little later (`KEPT_WRITE_EVERY_MS`, and at once when the app
 * leaves). What is kept and how it is written are `./persist`'s. Only while `place.mayWrite()`:
 * after the account signed out nothing is written again, whatever is still on its way.
 */
export function keepQueries(
  queryClient: QueryClient,
  account: { handle: string },
  place: KeptPlace,
): Keeping {
  let pending: PersistedClient | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const write = () => {
    if (timer) clearTimeout(timer);
    timer = undefined;
    const client = pending;
    pending = undefined;
    if (!client || stopped || !place.mayWrite()) return;
    const text = encodeKept(client as KeptClient);
    if (text) place.write(text);
    else place.remove();
  };

  const persister: Persister = {
    persistClient(client) {
      pending = client;
      timer ??= setTimeout(write, KEPT_WRITE_EVERY_MS);
    },
    async restoreClient() {
      const text = await place.read();
      return text ? decodeKept(text) : undefined;
    },
    removeClient: () => place.remove(),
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
  const stopLeaving = place.onLeave(write);

  return {
    restored,
    stop() {
      stopped = true;
      unsubscribe();
      stopLeaving();
      if (timer) clearTimeout(timer);
      pending = undefined;
    },
  };
}
