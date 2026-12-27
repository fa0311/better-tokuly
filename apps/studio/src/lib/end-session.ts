import { createApi, identity } from "@tokuly/api";
import { API_URL } from "./config";
import i18n from "./i18n";

/** Calls made in nobody's name: no store, no token. */
export const asNobody = createApi({
  baseUrl: API_URL,
  client: "desktop",
  fetch: (input, init) => globalThis.fetch(input, { ...init, credentials: "omit" }),
  language: () => i18n.language,
});
asNobody.session.assumeSignedOut();

/** How long the server may take. What it did not answer is asked again later. */
const LIMIT_MS = 10_000;

/**
 * Ends the session `refreshToken` belongs to, as signing out does. In nobody's name: with the access
 * token of whoever is signed in now, the server would end theirs. False when the server did not
 * answer that it is over; one that was over before counts as over.
 */
export async function endSession(refreshToken: string): Promise<boolean> {
  try {
    await asNobody
      .service(identity.AuthService)
      .signOut(
        { allAccountsOnDevice: true, parkedRefreshTokens: [refreshToken] },
        { timeoutMs: LIMIT_MS },
      );
    return true;
  } catch {
    return false;
  }
}
