import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The live list and every stream (`/live/<id>`, its UUID or short ID: a
 * `live.reminder` push, a friend going live, a shared link) open here, and
 * so do the gift history, the clip editor (`/live/clips/new`), a clip (`/clip/<id>`) and the
 * streamer's studio: its home, the new-stream form, the OBS widgets, the chat moderation, a
 * stream's control room, its form and its report.
 */
export default [
  { path: /^\/live\/?$/, screen: () => "/live" },
  { path: /^\/live\/gifts\/?$/, screen: () => "/live/gifts" },
  { path: /^\/live\/clips\/new\/?$/, screen: () => "/live/clips/new" },
  { path: /^\/clip\/([^/]+)\/?$/, screen: (match) => `/clip/${match[1]}` },
  { path: /^\/studio\/live\/?$/, screen: () => "/studio/live" },
  { path: /^\/studio\/live\/new\/?$/, screen: () => "/studio/live/new" },
  { path: /^\/studio\/live\/moderation\/?$/, screen: () => "/studio/live/moderation" },
  { path: /^\/studio\/live\/overlays\/?$/, screen: () => "/studio/live/overlays" },
  {
    path: /^\/studio\/live\/(?!(?:new|overlays|moderation)$)([^/]+)\/?$/,
    screen: (match) => `/studio/live/${match[1]}`,
  },
  {
    path: /^\/studio\/live\/([^/]+)\/(analytics|edit)\/?$/,
    screen: (match) => `/studio/live/${match[1]}/${match[2]}`,
  },
  { path: /^\/live\/(?!clips$)([^/]+)$/, screen: (match) => `/live/${match[1]}` },
  { path: /^\/live\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
