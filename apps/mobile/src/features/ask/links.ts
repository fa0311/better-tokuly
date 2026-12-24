import type { LinkTarget } from "#/seams/links";

/**
 * The question box's paths: the hub, the inbox (`ask.question`), a question
 * (`ask.answered`), a box and the questions sent open here; a shared box
 * link (`/q/<handle>`) and a profile's box card (`/u/<handle>/ask`) open the
 * box in the app, as do the prompts, the polls, the flames and the settings.
 */
export default [
  { path: /^\/ask\/?$/, screen: () => "/ask" },
  { path: /^\/ask\/inbox$/, screen: () => "/ask/inbox" },
  { path: /^\/ask\/sent$/, screen: () => "/ask/sent" },
  { path: /^\/ask\/settings$/, screen: () => "/ask/settings" },
  { path: /^\/ask\/q\/([^/]+)$/, screen: (match) => `/ask/q/${match[1]}` },
  { path: /^\/(?:ask\/u|q)\/([^/]+)$/, screen: (match) => `/ask/u/${match[1]}` },
  { path: /^\/u\/([^/]+)\/ask$/, screen: (match) => `/ask/u/${match[1]}` },
  { path: /^\/ask\/(prompts|polls|flames)$/, screen: (match) => `/ask/${match[1]}` },
  { path: /^\/ask\/prompts\/([^/]+)$/, screen: (match) => `/ask/p/${match[1]}` },
] satisfies LinkTarget[];
