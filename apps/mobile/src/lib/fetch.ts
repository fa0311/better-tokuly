import { fetch as expoFetch } from "expo/fetch";

/**
 * `expo/fetch` without cookies. The app proves who it is with its tokens
 * alone; on Android its requests would otherwise share the cookie store of
 * the web views (`features/web`), and carry a web session's cookie.
 *
 * A request that got no answer rejects with a `TypeError`, as `fetch` does everywhere else, so
 * that it reads as one (`errorMessage`): expo's is an error of its own with the system's words.
 */
export const withoutCookies = (async (input: string, init?: RequestInit) => {
  try {
    return await expoFetch(input, { ...(init as object), credentials: "omit" });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new TypeError("Network request failed", { cause: error });
  }
}) as unknown as typeof globalThis.fetch;
