import { onlineManager } from "@tanstack/react-query";
import { Code, ConnectError } from "@tokuly/api";
import * as errors from "@tokuly/core/errors";
import i18n from "#/lib/i18n";

/** A message fit to show for any thrown value (`@tokuly/core/errors`), in the app's language. */
export function errorMessage(error: unknown, options: errors.ErrorMessageOptions = {}): string {
  return errors.errorMessage(i18n, error, { offline: !onlineManager.isOnline(), ...options });
}

/** The text for a reason that came without an error (`@tokuly/core/errors`); undefined if unknown. */
export function reasonText(
  reason: string,
  options: errors.ErrorMessageOptions = {},
): string | undefined {
  return errors.reasonText(i18n, reason, options);
}

/**
 * Whether a read failed because the thing is not there for this viewer: gone, or not theirs to
 * see (the server does not always tell the two apart). Such a read shows the screen's "not
 * found"; any other failure (no network, a server error) shows `LoadFailed` with a retry.
 */
export function notThere(error: unknown): boolean {
  return (
    error instanceof ConnectError &&
    (error.code === Code.NotFound || error.code === Code.PermissionDenied)
  );
}
