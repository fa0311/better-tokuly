import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start";
import { withoutFormFields } from "#/lib/form-in-address";
import {
  contentSecurityPolicy,
  deploymentFrom,
  miniAppFrameOrigin,
  permissionsPolicy,
} from "#/lib/security-headers";

/**
 * Pages that are meant to be shown inside other sites. The live area's OBS
 * widgets (`/overlay/<token>`, linked by the API) are browser sources that
 * streaming tools may also put in a frame, and the embed pages of a public
 * video or short (`/embed/watch/<id>`, `/embed/shorts/<id>`) are the players
 * Discord and X frame for a pasted link; nothing else is.
 */
const EMBEDDABLE = ["/overlay/", "/embed/"];

const deployment = deploymentFrom(process.env);

/**
 * Every page gets its Content-Security-Policy and Permissions-Policy
 * (`#/lib/security-headers`). The nonce is new for each response; the router
 * puts it on the scripts it renders (`src/router.tsx`). A cache between the
 * server and the browsers (a CDN) must therefore not keep a page: its nonce
 * would be the same for everyone, and known to anyone who asks. No page may
 * be framed by another site unless it is made to be embedded, and a page frames
 * no other site than the players, and on the mini-app page that mini app.
 */
const securityHeaders = createMiddleware().server(async ({ next, pathname, request }) => {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");
  const result = await next({ context: { nonce } });
  const headers = result.response.headers;
  const embeddable = EMBEDDABLE.some((prefix) => pathname.startsWith(prefix));
  const miniApp = miniAppFrameOrigin(deployment, new URL(request.url));
  headers.set(
    "content-security-policy",
    contentSecurityPolicy(deployment, nonce, { embeddable, miniApp }),
  );
  headers.set(
    "permissions-policy",
    permissionsPolicy({ embeddable, player: pathname.startsWith("/embed/") }),
  );
  // The same for browsers that only know the older header.
  if (!embeddable) headers.set("x-frame-options", "DENY");
  if (!headers.has("cache-control")) headers.set("cache-control", "private, no-cache");
  return result;
});

/**
 * An address with a password or another field of a form in it (`#/lib/form-in-address`) is left for
 * the same page without it: first of all, so nothing renders it or writes it down.
 */
const nothingTypedInAddress = createMiddleware().server(({ next, request }) => {
  const location = withoutFormFields(new URL(request.url));
  if (location === undefined) return next();
  return new Response(null, { status: 303, headers: { location, "cache-control": "no-store" } });
});

/**
 * Declaring a start instance replaces Start's default middleware, so the
 * CSRF check of server functions is listed here explicitly.
 */
const csrf = createCsrfMiddleware({ filter: (context) => context.handlerType === "serverFn" });

export const startInstance = createStart(() => ({
  requestMiddleware: [nothingTypedInAddress, csrf, securityHeaders],
}));
