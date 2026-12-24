import {
  type Api,
  Code,
  ConnectError,
  createApi,
  identity,
  type RefreshTokenStore,
  VersionGate,
} from "@tokuly/api";
import { fetch as expoFetch } from "expo/fetch";
import { activeTokenStore, parkedTokens } from "#/features/session/vault";
import { API_URL } from "#/lib/config";
import i18n from "#/lib/i18n";
import { apiClientKind } from "#/platform/device";

/** The active account's API, and how its refresh token is moved out of the active store (`settleApi`). */
interface ActiveApi {
  api: Api;
  settle<T>(move: () => Promise<T>): Promise<T>;
}

/** Whether the server takes this app's version of the API: one answer for all of its accounts. */
export const versionGate = new VersionGate();

let active: ActiveApi | null = null;
/** Goes up with every `resetApi()`: an API of an older generation belongs to an account that left. */
let generation = 0;

/**
 * The API of the account that is active on this device. A session object
 * stands for one account: after a switch (or a sign-in beside another
 * account) `resetApi()` drops it, and the next call builds the API of
 * whoever is active now. `expo/fetch` streams, which server-streaming RPCs need.
 */
export function api(): Api {
  active ??= activeApi(generation);
  return active.api;
}

/**
 * The active account's API of one generation. The active token store is the
 * same storage whoever is active, so an API that outlived its account (a
 * report or an upload that goes on late) would refresh with the next
 * account's refresh token — and the server, seeing that token come back
 * spent, would revoke the next account's session (REFRESH_TOKEN_REUSE).
 * Once `resetApi()` ran, that API never touches the token store again and
 * never refreshes: a call goes out only with the access token it still
 * holds (a leave hook that outlasted its wait, `#/seams/lifecycle`, still
 * speaks as its own account), any other is refused (`isAccountLeft`).
 *
 * The same goes for the account's own token on its way out: `settle(move)`
 * lets a refresh that is on its way keep the token it was rotated to, and
 * starts no other while the token is moved — nor ever again once it was.
 */
function activeApi(own: number): ActiveApi {
  const left = () => own !== generation;
  let settling = false;
  const whileCurrent = async <T>(work: () => Promise<T>): Promise<T> => {
    if (left()) throw accountLeft();
    return work();
  };
  const store: RefreshTokenStore = {
    // Every refresh starts by reading the token: none starts once it is being moved.
    get: () => (settling ? Promise.reject(accountLeft()) : whileCurrent(activeTokenStore.get)),
    set: (token) => whileCurrent(() => activeTokenStore.set(token)),
    clear: () => whileCurrent(() => activeTokenStore.clear()),
    beside: () => whileCurrent(async () => Object.values(await parkedTokens())),
  };
  const fetch = ((input: string, init?: RequestInit) => {
    // A refresh carries no access token; nor does a call made once the held one ran out.
    if (
      left() &&
      !(new Headers(init?.headers).has("authorization") && held.session.peekAccessToken())
    )
      return Promise.reject(accountLeft());
    return withoutCookies(input, init);
  }) as typeof globalThis.fetch;
  const held = apiWith(store, fetch);
  return {
    api: held,
    async settle(move) {
      settling = true;
      try {
        // The refresh on its way, if there is one, also one no call waits for any more: its late
        // answer would land in the store of whoever is active then. A new one is refused its token.
        await held.session.settled();
        return await move();
      } catch (error) {
        // The token is still in the active store, and the account still the one in use: it refreshes as before.
        settling = false;
        throw error;
      }
    },
  };
}

/**
 * Moves the active account's refresh token out of the active store with
 * `move` (parks it, sets it aside as departed). A refresh may be on its way
 * with that token, and what is moved must be the token the server rotated it
 * to, not the spent one — sent again once the new tokens are in use, that one
 * gets the session revoked. Once `move` went through, that API starts no
 * refresh; `resetApi()` follows. When it fails (the device's storage), the
 * account stays the one in use and its API refreshes again.
 */
export function settleApi<T>(move: () => Promise<T>): Promise<T> {
  return active ? active.settle(move) : move();
}

/**
 * The longest a call waits for its answer, unless it names a limit of its own. The phone's own
 * requests have none: one whose connection went dead under it (a tunnel, a server that vanished)
 * is neither answered nor refused, and what waits for it (a sheet that cannot be put away while
 * it sends) would wait for good.
 */
export const ANSWER_LIMIT_MS = 30_000;

/** The API as the session whose refresh token `store` keeps (the active one's). */
export function apiWith(store: RefreshTokenStore, fetch = withoutCookies): Api {
  return createApi({
    baseUrl: API_URL,
    client: apiClientKind,
    refreshTokenStore: store,
    fetch,
    language: () => i18n.language,
    answerLimitMs: ANSWER_LIMIT_MS,
    versionGate,
  });
}

const ACCOUNT_LEFT = "ACCOUNT_LEFT";

function accountLeft(): ConnectError {
  return new ConnectError("the account left this device", Code.Aborted, {
    "x-tokuly-error": ACCOUNT_LEFT,
  });
}

/** A request of an account that is no longer the active one here, refused before it went out. */
export function isAccountLeft(error: unknown): boolean {
  return ConnectError.from(error).metadata.get("x-tokuly-error") === ACCOUNT_LEFT;
}

/**
 * `expo/fetch` without cookies. The app proves who it is with its tokens
 * alone; on Android its requests would otherwise share the cookie store of
 * the web views (`features/web`), and carry a web session's cookie.
 *
 * A request that got no answer rejects with a `TypeError`, as `fetch` does everywhere else, so
 * that it reads as one (`errorMessage`): expo's is an error of its own with the system's words.
 */
const withoutCookies = (async (input: string, init?: RequestInit) => {
  try {
    return await expoFetch(input, { ...(init as object), credentials: "omit" });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new TypeError("Network request failed", { cause: error });
  }
}) as unknown as typeof globalThis.fetch;

/** The active account's API goes: everything still holding it is refused from now on. */
export function resetApi(): void {
  generation += 1;
  active = null;
}

// Typed clients, created lazily. Features add their own next to their code.
export const authClient = () => api().service(identity.AuthService);
export const profileClient = () => api().service(identity.ProfileService);
