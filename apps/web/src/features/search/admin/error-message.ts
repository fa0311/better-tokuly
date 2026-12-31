import { errorMessage } from "#/lib/errors";

/**
 * The message for a failed staff action. Reasons of the search admin API are
 * looked up in this feature's strings first: other features use some of the
 * same reason names (`NOTE_TOO_LONG`) for other things.
 */
export function staffErrorMessage(error: unknown): string {
  return errorMessage(error, { namespace: "search" });
}
