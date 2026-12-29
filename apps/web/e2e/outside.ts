/**
 * Where the server under test finds a server that a test runs on this machine: a feed, a mini app's page, a
 * webhook's receiver, a server of the fediverse.
 *
 * One started for development takes it at its own address, `http://127.0.0.1:<port>` (its settings
 * allow loopback). A release refuses that; `TOKULY_E2E_OUTSIDE` then names the domain under which
 * `tools/ci/outside` puts this machine's ports on the internet's side of it, `https://p<port>.<domain>`.
 */
const DOMAIN = process.env.TOKULY_E2E_OUTSIDE;
/** Where `tools/ci/outside` ends the TLS of those names on this machine. */
const GATE = "127.0.0.1:8444";

/** `http://127.0.0.1:<port>` as the server under test, and the browser, reach it. */
export function outsideOrigin(local: string): string {
  return DOMAIN ? `https://p${new URL(local).port}.${DOMAIN}` : local;
}

/** Whether that is through the internet's side: what the server fetches from it for people arrives too. */
export const throughOutside = Boolean(DOMAIN);

/** The browser's way there: the names are nobody else's, and so is the CA. */
export const outsideArgs = DOMAIN ? [`--host-resolver-rules=MAP *.${DOMAIN} ${GATE}`] : [];
