import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The live list and every stream (`/live/<id>`, its UUID or short ID: a
 * `live.reminder` push, a friend going live, a shared link) open here, and
 * so do the gift history and the streamer's new-stream form and control room.
 * The clip editor (`/live/clips/new`) too. What else lives under
 * `/studio/live` — the studio's tools — is the web's: it opens in the web view, signed in. A
 * clip (`/clip/<id>`) has its own page here.
 */
export default [
  { path: /^\/live\/?$/, screen: () => "/live" },
  { path: /^\/live\/gifts\/?$/, screen: () => "/live/gifts" },
  { path: /^\/live\/clips\/new\/?$/, screen: () => "/live/clips/new" },
  { path: /^\/clip\/([^/]+)\/?$/, screen: (match) => `/clip/${match[1]}` },
  { path: /^\/studio\/live\/new\/?$/, screen: () => "/live/studio/new" },
  {
    path: /^\/studio\/live\/(?!(?:new|overlays|moderation)$)([^/]+)\/?$/,
    screen: (match) => `/live/studio/${match[1]}`,
  },
  { path: /^\/live\/(?!(?:clips|studio)$)([^/]+)$/, screen: (match) => `/live/${match[1]}` },
  { path: /^\/live\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
