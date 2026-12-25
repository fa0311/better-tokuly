import type { QueryClient, QueryFunctionContext, QueryKey } from "@tanstack/query-core";
import { journal, pushTo } from "./journal";

/**
 * Rule 5 of `docs/domains/realtime.md#client-contract`: a value that many rows show is held once,
 * by ID. The rows carry the ID; answers and events bring the values beside the rows. Every source
 * (an answer, an event, what the device kept, the store's own read) enters through `holdNewest`,
 * which keeps the higher version of each, so none can set a value back, in whatever order they come.
 */

/** A value with an ID, of which the copy with the higher version is the newer one. */
export interface Versioned {
  id: string;
  version: number | bigint;
}

/** The values held, by ID: what the store's query holds. */
export type HeldOnce<T> = Readonly<Record<string, T>>;

/** `held` with each of `values` that is newer than the copy in it; itself when none is. */
function newest<T extends Versioned>(held: HeldOnce<T>, values: readonly T[]): HeldOnce<T> {
  let next: Record<string, T> | undefined;
  for (const value of values) {
    const before = (next ?? held)[value.id];
    if (before && before.version >= value.version) continue;
    next ??= { ...held };
    next[value.id] = value;
  }
  return next ?? held;
}

/**
 * How long a store lives: as long as the cache. Rows of any age may name what is in it, so it goes
 * when they do (`removeQueries` where they are dropped), and not by a clock of its own.
 */
export const HELD_ONCE_GC_MS = Number.POSITIVE_INFINITY;

/** Puts `values` into the store under `key`, and into a read of it in flight. */
export function holdNewest<T extends Versioned>(
  queryClient: QueryClient,
  key: QueryKey,
  values: readonly T[],
): void {
  if (values.length === 0) return;
  const store = queryClient
    .getQueryCache()
    .build<HeldOnce<T>>(
      queryClient,
      queryClient.defaultQueryOptions<HeldOnce<T>>({ queryKey: key, gcTime: HELD_ONCE_GC_MS }),
    );
  if (store.state.data === undefined) queryClient.setQueryData<HeldOnce<T>>(key, {});
  pushTo<HeldOnce<T>>(queryClient, key, (held) => newest(held, values));
}

/**
 * The query of a store. Its data comes from beside the rows; its own read asks again for the IDs it
 * holds, `atOnce` at a time. That happens when an event may have been missed (rule 1: give its key
 * to `rereadOnWelcome` or `reread`) and never by age. `read` leaves out what it does not know any
 * more: the copy in hand stays then, since rows may still name it.
 */
export function heldOnceQuery<T extends Versioned>(
  key: QueryKey,
  read: (ids: string[], signal: AbortSignal) => Promise<readonly T[]>,
  atOnce: number,
) {
  return {
    queryKey: key,
    queryFn: async ({ client, signal }: QueryFunctionContext): Promise<HeldOnce<T>> => {
      let held = client.getQueryData<HeldOnce<T>>(key) ?? {};
      const ids = Object.keys(held);
      for (let from = 0; from < ids.length; from += atOnce)
        held = newest(held, await read(ids.slice(from, from + atOnce), signal));
      return held;
    },
    persister: journal,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: HELD_ONCE_GC_MS,
    // Nothing held is nothing to ask about.
    enabled: (query: { state: { data: unknown } }) => query.state.data !== undefined,
  };
}
