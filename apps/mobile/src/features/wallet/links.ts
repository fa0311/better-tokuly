import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * Every page of the wallet opens here; a hosted checkout returns to its purchase, and what the
 * team decided about a payout leads to the payout. An address this version does not know goes to the web.
 */
export default [
  { path: /^\/wallet\/?$/, screen: () => "/wallet" },
  { path: /^\/wallet\/buy\/?$/, screen: () => "/wallet/buy" },
  { path: /^\/wallet\/history\/?$/, screen: () => "/wallet/history" },
  { path: /^\/wallet\/purchases\/?$/, screen: () => "/wallet/purchases" },
  { path: /^\/wallet\/purchases\/([^/]+)\/?$/, screen: (match) => `/wallet/purchases/${match[1]}` },
  { path: /^\/wallet\/limit\/?$/, screen: () => "/wallet/limit" },
  { path: /^\/wallet\/earnings\/?$/, screen: () => "/wallet/earnings" },
  { path: /^\/wallet\/payouts\/([^/]+)\/?$/, screen: (match) => `/wallet/payouts/${match[1]}` },
  { path: /^\/wallet\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
