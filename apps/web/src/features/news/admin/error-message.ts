import { errorMessage } from "#/lib/errors";

/**
 * The message for a failed staff action. Reasons of the news admin API are
 * looked up in this feature's strings first: other features use some of the
 * same reason names (`INVALID_NAME`, `INVALID_TAG`) for other things.
 */
export function staffErrorMessage(error: unknown): string {
  return errorMessage(error, { namespace: "news" });
}
