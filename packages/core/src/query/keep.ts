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
  looksForNewItself,
  shouldKeep,
} from "./persist";

/**
 * Keeps an account's query cache on the device (what of it, and how it is written: `./persist`),
 * the same in every app. An entry of its own, not part of `../query`: only the code that keeps
 * uses it, and the web loads that after its first page.
 */

/** The cache is written at most this often, and when the app leaves the screen (`flush`). */
const WRITE_EVERY_MS = 3_000;

/**
 * Where one account's copy lives: a file in the app, a record in the browser's IndexedDB. Losing
 * it costs a spinner, never data: nothing here may throw. It refuses a write once the account is
 * no longer the one signed in.
 */
export interface KeptStore {
  read(): Promise<string | null | undefined>;
  write(text: string): void;
  remove(): void;
}

export interface Keeping {
  /** Settles once what was kept is in the cache (or there was nothing). */
  restored: Promise<void>;
  /** Writes now what waits to be written: the app leaves the screen and may not come back. */
  flush(): void;
  /** Ends the writing; what was not written yet is dropped. */
  stop(): void;
}

/**
 * Keeps `queryClient` (the account's own): what was kept is put back first, then every change is
 * written, a little later. What was kept is what was last seen, not what is true now: it is read
 * again as soon as it is shown, the lists that otherwise trust realtime to keep them current too.
 *
 * `inView`: whether the app is on screen. Out of view nothing is written but by `flush`, so that of
 * several tabs of a browser the one in use writes last.
 */
export function keepQueries(
  queryClient: QueryClient,
  viewer: { handle: string },
  store: KeptStore,
  inView: () => boolean = () => true,
): Keeping {
  let pending: PersistedClient | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  let unsubscribe = () => {};

  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = undefined;
    const client = pending;
    pending = undefined;
    if (!client || stopped) return;
    const text = encodeKept(client as KeptClient);
    if (text) store.write(text);
    else store.remove();
  };

  const putBack = new Set<string>();
  const persister: Persister = {
    persistClient(client) {
      pending = client;
      timer ??= setTimeout(() => {
        timer = undefined;
        if (inView()) flush();
      }, WRITE_EVERY_MS);
    },
    async restoreClient() {
      const text = await store.read();
      const copy = text && !stopped ? decodeKept(text) : undefined;
      for (const query of copy?.clientState.queries ?? [])
        if (!looksForNewItself(query.queryKey)) putBack.add(query.queryHash);
      return copy;
    },
    removeClient: () => store.remove(),
  };

  for (const prefix of keptPrefixes(viewer))
    queryClient.setQueryDefaults(prefix, { gcTime: KEPT_GC_MS });

  const options = { queryClient, persister, buster: KEPT_VERSION, maxAge: KEPT_MAX_AGE_MS };
  const restored = persistQueryClientRestore(options)
    .catch(() => {})
    .then(() => {
      if (stopped) return;
      if (putBack.size > 0)
        void queryClient.invalidateQueries({
          refetchType: "none",
          predicate: (query) => putBack.has(query.queryHash),
        });
      unsubscribe = persistQueryClientSubscribe({
        ...options,
        dehydrateOptions: {
          shouldDehydrateQuery: shouldKeep(viewer),
          shouldDehydrateMutation: () => false,
        },
      });
    });

  return {
    restored,
    flush,
    stop() {
      stopped = true;
      unsubscribe();
      if (timer) clearTimeout(timer);
      pending = undefined;
    },
  };
}
