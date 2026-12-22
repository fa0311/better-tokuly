import type { LinkTarget } from "#/seams/links";

/** The settings the app has: the rest of `/settings` stays with the web (`features/web/links.ts`). */
export default [
  { path: /^\/settings$/, screen: () => "/settings" },
  { path: /^\/settings\/profile$/, screen: () => "/settings/profile" },
  { path: /^\/settings\/account$/, screen: () => "/settings/account" },
  { path: /^\/settings\/privacy$/, screen: () => "/settings/privacy" },
  { path: /^\/settings\/security$/, screen: () => "/settings/security" },
  { path: /^\/settings\/connections$/, screen: () => "/settings/connections" },
  {
    path: /^\/settings\/connections\/callback\/([^/]+)$/,
    screen: (match) => `/settings/connection-callback?provider=${match[1]}`,
  },
] satisfies LinkTarget[];
