import type { DescService } from "@bufbuild/protobuf";
import type { Client } from "@connectrpc/connect";
import { Code, ConnectError, errorReason, isRateLimited, retryAfterMs } from "@tokuly/api";

declare module "@tanstack/query-core" {
  interface Register {
    /** `limitMs`: how long the slow call has that a read makes (`answerLimitMs`), for an app whose reads end by themselves. */
    queryMeta: { limitMs?: number };
  }
}

/** Errors that will not get better by asking again. */
const FINAL_CODES = new Set([
  Code.NotFound,
  Code.PermissionDenied,
  Code.Unauthenticated,
  Code.InvalidArgument,
  Code.FailedPrecondition,
  Code.AlreadyExists,
  Code.Unimplemented,
  // It had its time (`limits.ts` of `@tokuly/api`): the person waited that long and is told, not
  // made to wait as long again.
  Code.DeadlineExceeded,
]);

/** The longest wait a rate-limited query is asked again after; longer, the screen shows the error. */
const RATE_LIMIT_WAIT_MS = 10_000;

/**
 * The query retry rule of every app: twice at most, never for an answer that
 * will not change. A rate-limited query is asked again once, and only when
 * the server named a short wait (see `retryDelay`): asking blindly would
 * only add to the count.
 */
export function shouldRetry(failures: number, error: unknown): boolean {
  if (isRateLimited(error)) {
    const wait = retryAfterMs(error);
    return failures < 1 && wait !== undefined && wait <= RATE_LIMIT_WAIT_MS;
  }
  return failures < 2 && !(error instanceof ConnectError && FINAL_CODES.has(error.code));
}

/**
 * Refusals the server gives before it does anything: a session it could not look up for a moment
 * (`SESSION_UNVERIFIABLE`, neither its cache nor its database answered in time). The server asks
 * the app to keep the session and try again.
 */
const REFUSED_BEFORE_ANYTHING = new Set(["SESSION_UNVERIFIABLE"]);

/**
 * The mutation retry rule of every app: a change is never sent twice, except when the server
 * refused it before doing anything (`REFUSED_BEFORE_ANYTHING`), where twice more is safe for any
 * change, idempotent or not. Waits as queries do (`retryDelay`).
 */
export function shouldRetryMutation(failures: number, error: unknown): boolean {
  return failures < 2 && REFUSED_BEFORE_ANYTHING.has(errorReason(error) ?? "");
}

/** How long a query waits before it is asked again: what the server named, or TanStack Query's own backoff. */
export function retryDelay(failures: number, error: unknown): number {
  return (isRateLimited(error) && retryAfterMs(error)) || Math.min(1000 * 2 ** failures, 30_000);
}

/** What a query and a change do by default, on the web and in the app. */
export function queryDefaults(isOnline: () => boolean) {
  return {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      // Without a network a read fails at once, and the screen says so (`LoadFailed`) or keeps what it
      // has. The library's own way is to pause it, which no screen can tell from a slow answer: its
      // loading state stood for as long as the network was away.
      networkMode: "always",
      retry: (failures: number, error: unknown) => isOnline() && shouldRetry(failures, error),
      retryDelay,
      // What is on screen is read again by itself once the network is back.
      refetchOnReconnect: true,
    },
    // A change is sent once, unless the server refused it before doing anything.
    mutations: { retry: shouldRetryMutation, retryDelay },
  } as const;
}

/**
 * Where a query gets its typed API client: a function, so query options can
 * be built while rendering before the API exists (a server render), and the
 * client is only asked for when the query runs. Each app passes its own.
 */
export type ClientSource<S extends DescService> = () => Client<S>;

/** `getNextPageParam` for the API's cursor pages: the next cursor, or the end. */
export function nextCursor(last: { page?: { nextCursor: string } }): string | undefined {
  return last.page?.nextCursor || undefined;
}
