import * as errors from "@tokuly/core/errors";
import i18n from "#/lib/i18n";
import { isOnline, useOnline } from "#/lib/online";
import { noticeRefusal } from "#/stores/guest-prompt";
import { useTranslation } from "./use-translation";

export type { ErrorMessageOptions } from "@tokuly/core/errors";

/**
 * A message fit to show the user for any thrown value, in the language the
 * web app shows (`@tokuly/core/errors`): the shared `errors` namespace has
 * every reason, a feature's own wording is under `errors` in its namespace.
 * A guest whose press took an account also gets the sign-up prompt.
 *
 * For what is said once, as something happens (a toast). What a component draws stays on screen while
 * words arrive and the language changes: it takes `useErrorWords`.
 */
export function errorMessage(error: unknown, options: errors.ErrorMessageOptions = {}): string {
  noticeRefusal(error);
  return errors.errorMessage(i18n, error, { offline: !isOnline(), ...options });
}

/** The text of an error that tells more than its reason (`@tokuly/core/errors`); undefined for every other. */
export function detailText(error: unknown): string | undefined {
  return errors.detailText(i18n, error);
}

/** The text for a reason that came without an error (`@tokuly/core/errors`); undefined if unknown. */
export function reasonText(
  reason: string,
  options: errors.ErrorMessageOptions = {},
): string | undefined {
  return errors.reasonText(i18n, reason, options);
}

/** The words for errors and reasons a component draws: `errorMessage` and `reasonText`, by its own `i18n`. */
export function useErrorWords() {
  const { i18n } = useTranslation("errors");
  const online = useOnline();
  return {
    /** Whether nothing went wrong but the network is away: the words are "you're offline" then. */
    offline: (error: unknown): boolean => !online && errors.isNetworkFailure(error),
    message(error: unknown, options: errors.ErrorMessageOptions = {}): string {
      noticeRefusal(error);
      return errors.errorMessage(i18n, error, { offline: !online, ...options });
    },
    reason: (reason: string, options: errors.ErrorMessageOptions = {}): string | undefined =>
      errors.reasonText(i18n, reason, options),
  };
}

/** A duration limit in words: "60秒", "10分", "3時間" ("60 sec", "10 min", "3 hr"). */
export function durationLimit(seconds: number): string {
  return errors.durationLimit(i18n, seconds);
}
