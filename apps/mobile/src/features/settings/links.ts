import type { LinkTarget } from "#/seams/links";

/** The settings the app has: the rest of `/settings` stays with the web (`features/web/links.ts`). */
export default [
  { path: /^\/settings$/, screen: () => "/settings" },
  { path: /^\/settings\/group\/([a-z]+)$/, screen: (match) => `/settings/group/${match[1]}` },
  { path: /^\/settings\/profile$/, screen: () => "/settings/profile" },
  { path: /^\/settings\/profile-book$/, screen: () => "/settings/profile-book" },
  { path: /^\/settings\/account$/, screen: () => "/settings/account" },
  { path: /^\/settings\/accounts$/, screen: () => "/accounts" },
  { path: /^\/settings\/birthdate$/, screen: () => "/settings/birthdate" },
  { path: /^\/settings\/privacy$/, screen: () => "/settings/privacy" },
  { path: /^\/settings\/privacy\/blocked$/, screen: () => "/settings/blocked" },
  { path: /^\/settings\/federation$/, screen: () => "/settings/federation" },
  { path: /^\/settings\/import$/, screen: () => "/settings/import" },
  { path: /^\/settings\/licenses$/, screen: () => "/licenses" },
  { path: /^\/settings\/appearance$/, screen: () => "/settings/appearance" },
  { path: /^\/settings\/appearance\/theme$/, screen: () => "/settings/theme" },
  { path: /^\/settings\/data$/, screen: () => "/settings/data" },
  { path: /^\/settings\/security$/, screen: () => "/settings/security" },
  { path: /^\/settings\/security\/log$/, screen: () => "/settings/security-log" },
  // `/device` is what a device without a browser shows, with its code.
  { path: /^\/(?:settings\/security\/)?device$/, screen: () => "/settings/device-login" },
  {
    path: /^\/developers\/authorized$/,
    unclaimed: true,
    screen: () => "/settings/connected-apps",
  },
  { path: /^\/settings\/connections$/, screen: () => "/settings/connections" },
  {
    path: /^\/settings\/connections\/callback\/([^/]+)$/,
    screen: (match) => `/settings/connection-callback?provider=${match[1]}`,
  },
] satisfies LinkTarget[];
