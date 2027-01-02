import { Code, ConnectError } from "@connectrpc/connect";

/** Response header/trailer carrying the machine-readable error reason. */
export const ERROR_REASON_HEADER = "x-tokuly-error";

/**
 * The machine-readable reason of an API error (e.g. `HANDLE_TAKEN`), used to
 * pick a localized message. `undefined` for non-API errors.
 */
export function errorReason(error: unknown): string | undefined {
  if (!(error instanceof ConnectError)) return undefined;
  // The server sends the reason as a header and again as a trailer, and the
  // metadata joins repeated values ("HANDLE_TAKEN, HANDLE_TAKEN"): take one.
  const reason = error.metadata.get(ERROR_REASON_HEADER)?.split(",")[0]?.trim();
  return reason || undefined;
}

export function isApiError(error: unknown): error is ConnectError {
  return error instanceof ConnectError;
}

/** True when the error means "not signed in" (as opposed to a rejected action). */
export function isUnauthenticated(error: unknown): boolean {
  return error instanceof ConnectError && error.code === Code.Unauthenticated;
}

/** True when the server asks the caller to slow down: a rate limit. */
export function isRateLimited(error: unknown): error is ConnectError {
  return error instanceof ConnectError && error.code === Code.ResourceExhausted;
}

/** How long the server asked to wait before trying again (`Retry-After`), in milliseconds. */
export function retryAfterMs(error: unknown): number | undefined {
  if (!(error instanceof ConnectError)) return undefined;
  const seconds = Number(error.metadata.get("retry-after")?.split(",")[0]);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : undefined;
}

/** Reasons that mean the access token should be refreshed and the call retried. */
const STALE_TOKEN_REASONS = new Set(["TOKEN_EXPIRED", "TOKEN_INVALID"]);

export function isStaleToken(error: unknown): boolean {
  const reason = errorReason(error);
  return isUnauthenticated(error) && reason !== undefined && STALE_TOKEN_REASONS.has(reason);
}

/**
 * The account is under the minimum age (`ACCOUNT_TOO_YOUNG`): it answered
 * so, perhaps on another device, and reaches only signing in, its own
 * account and its deletion until that birthday.
 */
export function isAccountTooYoung(error: unknown): boolean {
  return (
    error instanceof ConnectError &&
    error.code === Code.PermissionDenied &&
    errorReason(error) === "ACCOUNT_TOO_YOUNG"
  );
}

/** What a proxy with no server behind it, a refused connection or a wait that ran out come to. */
const NO_ANSWER_CODES = new Set([
  Code.Unknown,
  Code.Unavailable,
  Code.DeadlineExceeded,
  Code.Internal,
]);

/**
 * The server did not answer: no connection, no answer in time, or a proxy speaking in its place (the
 * server gives a reason with every refusal). It says nothing about what was asked, so it is never
 * read as a "no" (`docs/domains/realtime.md#client-contract`, rule 6).
 */
export function isNoAnswer(error: unknown): boolean {
  if (!(error instanceof ConnectError)) return error instanceof TypeError;
  return NO_ANSWER_CODES.has(error.code) && errorReason(error) === undefined;
}

/** The call had its time and no answer came (`limits.ts`): whoever waited is told, and not made to wait as long again. */
export function ranOutOfTime(error: unknown): boolean {
  return error instanceof ConnectError && error.code === Code.DeadlineExceeded;
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ConnectError && error.code === Code.NotFound;
}

/** Whether it was refused because it is for adults only: the person is told so, in one line. */
export function forAdults(error: unknown): boolean {
  return errorReason(error) === "ADULTS_ONLY";
}

/** Whether a video is there for this viewer, but not yet: its upload is still being processed. */
export function beingPrepared(error: unknown): boolean {
  return errorReason(error) === "VIDEO_PROCESSING";
}

/**
 * Whether a read failed because the thing is not there for this viewer: gone, or not theirs to
 * see (the server does not always tell the two apart). Such a read shows the screen's "not
 * found"; any other failure (no network, a server error) keeps what was read before, or offers
 * to try again.
 */
export function notThere(error: unknown): boolean {
  return (
    error instanceof ConnectError &&
    (error.code === Code.NotFound || error.code === Code.PermissionDenied) &&
    !forAdults(error)
  );
}

/** Refusals that say no more than that it may not be. */
const UNEXPLAINED = new Set(["FORBIDDEN", "NOT_ALLOWED", "PERMISSION_DENIED"]);
/** Reasons for which something is not found that tell more than that. */
const EXPLAINED = new Set(["INVITE_INVALID", "REMOTE_ACCOUNT_SUSPENDED", "TIMETABLE_NOT_SHARED"]);

/**
 * Whether what is not there (`notThere`) comes with a reason the person can be told: they were taken
 * out of the group, the list is private. Its own words are shown then, not that it is gone.
 */
export function saysWhyNot(error: unknown): boolean {
  const reason = notThere(error) ? errorReason(error) : undefined;
  if (!reason) return false;
  return isNotFound(error) ? EXPLAINED.has(reason) : !UNEXPLAINED.has(reason);
}

export { Code, ConnectError };
