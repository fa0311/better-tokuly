import { followLink } from "#/features/navigation/tabs-under";
import { incomingRoute } from "#/features/web/incoming";

/**
 * A link that opens the app from outside (a Tokuly link tapped in another app, the web's
 * 「アプリで開く」): the paths are the web's, and the features say which screen each one is
 * (`#/features/web/incoming`). Signed out, the link waits for the sign-in (`(app)/_layout`).
 */
export function redirectSystemPath({
  path,
  initial,
}: {
  path: string;
  initial: boolean;
}): string | null {
  try {
    const route = incomingRoute(path);
    return !initial && followLink(route) ? null : route;
  } catch {
    // Whatever arrived, the app opens: at its start.
    return "/";
  }
}
