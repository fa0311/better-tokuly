import * as errors from "@tokuly/core/errors";
import i18n from "./i18n";

/** A message fit to show for any thrown value; live's own wording first. */
export function errorMessage(error: unknown): string {
  return errors.errorMessage(i18n, error, { namespace: "live" });
}

/** The text for a reason a form found itself (live's wording first); nothing for none. */
export function reasonText(reason: string | undefined): string | undefined {
  return reason === undefined ? undefined : errors.reasonText(i18n, reason, { namespace: "live" });
}
