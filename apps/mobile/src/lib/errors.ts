import { onlineManager } from "@tanstack/react-query";
import * as errors from "@tokuly/core/errors";
import i18n from "#/lib/i18n";

export { beingPrepared, forAdults, notThere, saysWhyNot } from "@tokuly/api";

/** A message fit to show for any thrown value (`@tokuly/core/errors`), in the app's language. */
export function errorMessage(error: unknown, options: errors.ErrorMessageOptions = {}): string {
  return errors.errorMessage(i18n, error, { offline: !onlineManager.isOnline(), ...options });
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
