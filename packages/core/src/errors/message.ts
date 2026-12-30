import { Code, chat, errorReason, identity, isApiError, toDate } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { formatDate } from "../format";
import { AssetFailedError } from "./asset-error";
import { LocalFileError, NetworkError, TransferError } from "./transfer-error";

export interface ErrorMessageOptions {
  /**
   * The i18n namespace of the feature that is showing the error. Its own
   * `errors.<REASON>` text is preferred, so a reason several features can hit
   * (an upload that failed, a name too long) reads right on each of their screens.
   */
  namespace?: string;
  /** The device has no network now: a request that got no answer says that, not "check your connection". */
  offline?: boolean;
}

/**
 * The localized text for an API reason, also one that came without an error
 * (a draft that failed, a refused name): the calling feature's own wording
 * first, then the shared one (the `errors` namespace, which has every reason
 * the API returns, so the text never depends on which features' strings an
 * app has loaded). Undefined for a reason nobody knows.
 */
export function reasonText(
  i18n: I18n,
  reason: string,
  { namespace }: ErrorMessageOptions = {},
): string | undefined {
  // Asked for, not whether it `exists`: only a text looked for in vain is drawn again once its words arrive.
  const own = namespace && i18n.t(`errors.${reason}`, { ns: namespace, defaultValue: "" });
  if (own) return own;
  if (i18n.exists(reason, { ns: "errors" })) return i18n.t(reason, { ns: "errors" });
  return undefined;
}

/**
 * The text of an error that tells more than its reason, such as the age this server is for.
 * Undefined for every other: its reason says it all (`reasonText`).
 */
export function detailText(i18n: I18n, error: unknown): string | undefined {
  if (!isApiError(error)) return undefined;
  if (errorReason(error) === "SUMMARY_LIMIT") {
    const [limit] = error.findDetails(chat.SummaryLimitSchema);
    const at = formatDate(i18n.language, toDate(limit?.againAt), "time");
    return at && i18n.t("SUMMARY_LIMIT_UNTIL", { ns: "errors", at });
  }
  if (errorReason(error) !== "AGE_RESTRICTED") return undefined;
  const [told] = error.findDetails(identity.AgeRestrictedSchema);
  return told && i18n.t("AGE_RESTRICTED_FROM", { ns: "errors", age: told.minAge });
}

/**
 * A message fit to show the user for any thrown value: the localized text
 * for the API's error reason when there is one, a network hint only when the
 * request never got an answer ("you're offline" when the device knows that it
 * is), what went wrong with an upload or a file on
 * the device, and a generic apology otherwise. That last one is a bug or a
 * reason without a text, so it is logged.
 */
export function errorMessage(
  i18n: I18n,
  error: unknown,
  options: ErrorMessageOptions = {},
): string {
  if (error instanceof AssetFailedError) return assetFailureMessage(i18n, error, options);
  const reason = errorReason(error);
  const detailed = detailText(i18n, error);
  if (detailed) return detailed;
  const known = reason ? reasonText(i18n, reason, options) : undefined;
  if (known) return known;
  if (reason === "RATE_LIMITED" || (isApiError(error) && error.code === Code.ResourceExhausted))
    return i18n.t("RATE_LIMITED", { ns: "errors" });
  if (isNetworkFailure(error))
    return options.offline
      ? i18n.t("state.offline", { ns: "common" })
      : i18n.t("network", { ns: "errors" });
  if (error instanceof TransferError)
    return i18n.t(error.status === 413 ? "uploadTooLarge" : "uploadRefused", { ns: "errors" });
  if (error instanceof LocalFileError) return i18n.t("fileUnreadable", { ns: "errors" });
  logUnknown(error);
  return i18n.t("generic", { ns: "errors" });
}

/**
 * The messages of a failed `fetch`: Chrome, Firefox, Safari, React Native,
 * Node. Any other `TypeError` is a bug.
 */
const FAILED_FETCH =
  /failed to fetch|networkerror|load failed|network request failed|fetch failed/i;

/** True when the request never got an answer, so checking the connection is the right hint. */
export function isNetworkFailure(error: unknown): boolean {
  if (error instanceof NetworkError) return true;
  if (error instanceof TypeError) return FAILED_FETCH.test(error.message);
  if (!isApiError(error)) return false;
  if (error.code === Code.Unavailable || error.code === Code.DeadlineExceeded) return true;
  // Connect turns a fetch that failed into Unknown, with the fetch's error as the cause.
  return error.code === Code.Unknown && !errorReason(error) && isNetworkFailure(error.cause);
}

/** Errors already logged: a screen shows the same error on every render. */
const logged = new WeakSet<object>();

function logUnknown(error: unknown): void {
  if (typeof error === "object" && error !== null) {
    if (logged.has(error)) return;
    logged.add(error);
  }
  console.error("[tokuly] shown as a generic error:", error);
}

/**
 * A duration limit in words: "60秒", "10分", "3時間" ("60 sec", "10 min",
 * "3 hr"). Up to two minutes count in seconds, as phones show them.
 */
export function durationLimit(i18n: I18n, seconds: number): string {
  if (seconds <= 120 || seconds % 60 !== 0)
    return i18n.t("limit.seconds", { ns: "errors", count: seconds });
  if (seconds % 3600 === 0) return i18n.t("limit.hours", { ns: "errors", count: seconds / 3600 });
  return i18n.t("limit.minutes", { ns: "errors", count: seconds / 60 });
}

/** What to say about an upload the server refused after processing. */
function assetFailureMessage(
  i18n: I18n,
  error: AssetFailedError,
  options: ErrorMessageOptions,
): string {
  if (error.reason === "MEDIA_TOO_LONG" && error.maxDurationSeconds > 0)
    return i18n.t("MEDIA_TOO_LONG_LIMIT", {
      ns: "errors",
      limit: durationLimit(i18n, error.maxDurationSeconds),
    });
  // A reason without a text of its own still says that the file was refused.
  return (
    reasonText(i18n, error.reason, options) ??
    reasonText(i18n, "ASSET_FAILED", options) ??
    i18n.t("ASSET_FAILED", { ns: "errors" })
  );
}
