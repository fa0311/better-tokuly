import { API_VERSION, API_VERSION_HEADER } from "@tokuly/api/version";
import { API_PATH, api } from "./api";

/**
 * Sends a call for a page that is going away (closed, reloaded, left for another site): an ordinary
 * one would be dropped with the page, so this one is marked to outlive it, and nobody waits for its
 * answer. It says what every call of `createApi` says of this client. `method` is
 * `package.Service/Method`, `body` its request as JSON.
 */
export function callOnLeave(method: string, body: string): void {
  const token = api().session.peekAccessToken();
  void fetch(`${window.location.origin}${API_PATH}/${method}`, {
    method: "POST",
    keepalive: true,
    credentials: "include",
    headers: {
      "content-type": "application/json",
      "x-tokuly-client": "web",
      [API_VERSION_HEADER]: API_VERSION,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body,
  }).catch(() => {});
}
