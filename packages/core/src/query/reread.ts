import { notifyManager, type Query, type QueryClient, type QueryKey } from "@tanstack/query-core";
import { isNoAnswer, notThere } from "@tokuly/api";

/** The app's realtime connection, as far as reading again needs it (`RealtimeClient`). */
export interface WelcomingConnection {
  readonly connectionStatus: string;
  onFrame(listener: (frame: { body: { case?: string } }) => void): () => void;
}

/** After a reconnect, queries are read again at a random moment within this long. */
const REREAD_SPREAD_MS = 2_000;

/**
 * Reads the queries under `keys` again, and a read already in flight does
 * not count: it may have been answered before what the caller knows changed
 * (`docs/domains/realtime.md#client-contract`, rule 1). TanStack Query would join that
 * read when the query has no data yet, so it is cancelled and replaced here;
 * whoever waited on it gets the new answer. Queries on screen are read at
 * once, the others are marked stale and read when they are next shown.
 * `covered` leaves out queries that read themselves again (a topic's
 * `onSubscribed`).
 */
export function reread(
  queryClient: QueryClient,
  keys: readonly QueryKey[],
  covered: (queryKey: QueryKey) => boolean = () => false,
): Promise<void> {
  const reads: Promise<unknown>[] = [];
  const seen = new Set<Query>();
  notifyManager.batch(() => {
    for (const queryKey of keys)
      for (const query of queryClient.getQueryCache().findAll({ queryKey })) {
        if (seen.has(query) || covered(query.queryKey)) continue;
        seen.add(query);
        query.invalidate();
        // Not `refetchQueries`: it passes over a first read nobody watches yet (a route's loader).
        if (query.state.fetchStatus !== "idle") void query.cancel({ silent: true });
        else if (!query.isActive() || query.isStatic()) continue;
        reads.push(query.fetch().catch(() => {}));
      }
  });
  return Promise.all(reads).then(() => {});
}

/**
 * Rule 3 (a removed person leaves every feature) for queries that may hold
 * their content: what nobody watches and nobody is reading loses what it
 * holds, so that it is not shown again while it is read on its next showing;
 * the rest is read again ({@link reread}: on screen at once, a read in flight
 * replaced). A query on screen is never removed: its screen would go on
 * showing what it held, and nothing would read it again.
 */
export function forgetQueries(queryClient: QueryClient, keys: readonly QueryKey[]): Promise<void> {
  for (const queryKey of keys)
    queryClient.removeQueries({
      queryKey,
      predicate: (query) => !query.isActive() && query.state.fetchStatus === "idle",
    });
  return reread(queryClient, keys);
}

/**
 * Calls {@link reread} for `keys` on every Welcome of `connection`, the
 * first one too: a read that started before the user's subscription was in
 * place may have missed a push, and pushes sent while the connection was
 * down are lost. The first Welcome reads at once; one after a reconnect at a
 * random moment within two seconds, so that a restarted gateway's audience
 * does not read again all at once. Returns a function that stops it.
 *
 * Register it before the connection's first Welcome can arrive: in the
 * effect that calls `client.start()`, before that call (the background
 * features do). Registered later, it treats the next Welcome as a reconnect
 * and has missed the first: reads of `keys` begun before then are kept. A
 * screen registering while connected is fine for queries it starts itself;
 * one whose keys may already hold such reads calls `reread` once as well.
 */
export function rereadOnWelcome(
  queryClient: QueryClient,
  connection: WelcomingConnection,
  keys: readonly QueryKey[],
  covered?: (queryKey: QueryKey) => boolean,
): () => void {
  let reconnect = connection.connectionStatus === "connected";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const off = connection.onFrame((frame) => {
    if (frame.body.case !== "welcome") return;
    clearTimeout(timer);
    if (reconnect)
      timer = setTimeout(
        () => void reread(queryClient, keys, covered),
        Math.random() * REREAD_SPREAD_MS,
      );
    else void reread(queryClient, keys, covered);
    reconnect = true;
  });
  return () => {
    off();
    clearTimeout(timer);
  };
}

/** A timer holds no longer than this. */
const TIMER_MAX_MS = 2 ** 31 - 1;

/**
 * Reads `key` again right after `at`, a moment the server told (a rule ends, a class begins), by its clock (`now`).
 * Nothing for 0. Returns what calls it off.
 */
export function rereadAt(
  queryClient: QueryClient,
  queryKey: QueryKey,
  at: number,
  now: () => number,
): (() => void) | undefined {
  if (!at) return undefined;
  const timer = setTimeout(
    () => void queryClient.invalidateQueries({ queryKey }),
    Math.min(Math.max(0, at - now()) + 500, TIMER_MAX_MS),
  );
  return () => clearTimeout(timer);
}

/** A call that failed as the server came back is in its query's state by then. */
const FAILED_BY_THEN_MS = 250;

/**
 * Reads again what the server did not answer (`isNoAnswer`) each time it is back (`Api.reach`): what is
 * on screen at a random moment within two seconds, the rest when it is next shown. So a screen that says
 * that its read failed draws by itself, also where there is no realtime connection whose Welcome would
 * have it read again (rule 6). What the server refused is not asked for again. Returns what stops it.
 */
export function rereadWhenBack(
  queryClient: QueryClient,
  reach: { onBack(listener: () => void): () => void },
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const off = reach.onBack(() => {
    timer ??= setTimeout(
      () => {
        timer = undefined;
        notifyManager.batch(() => {
          for (const query of queryClient.getQueryCache().getAll()) {
            const { status, error, fetchStatus } = query.state;
            if (status !== "error" || fetchStatus !== "idle" || !isNoAnswer(error)) continue;
            if (query.isActive()) void query.fetch().catch(() => {});
            else query.invalidate();
          }
        });
      },
      FAILED_BY_THEN_MS + Math.random() * REREAD_SPREAD_MS,
    );
  });
  return () => {
    off();
    clearTimeout(timer);
  };
}

/**
 * Whether what failed is a read over what is already on screen: that stays, and the app says in a toast that
 * it is from before. One that fails with nothing to show is its screen's to say (`LoadFailed`), a next page is
 * `LoadMore`'s, and what is gone since (an invite link that was ended) is no failure: its place says so (`NotRead`).
 */
export function failedOverRows(error: unknown, query: Query<unknown, unknown, unknown>): boolean {
  const { data, fetchMeta } = query.state;
  return (
    data !== undefined && query.getObserversCount() > 0 && !fetchMeta?.fetchMore && !notThere(error)
  );
}
