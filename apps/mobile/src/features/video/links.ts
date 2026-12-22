import type { LinkTarget } from "#/seams/links";

/**
 * The server's video paths (a new upload of a subscribed channel, a reply
 * to a comment, a shared link, a watch party's invitation) open the app's
 * own screens. A party's link is the web's page for anyone (`/join/party/…`)
 * or the one for people signed in (`/party/…`): here both are the party
 * screen. What the studio still lacks stays on the web (`features/web/links.ts`).
 */
export default [
  { path: /^\/watch\/?$/, screen: () => "/watch" },
  { path: /^\/watch\/(history|channels)$/, screen: (match) => `/watch/${match[1]}` },
  { path: /^\/watch\/playlists$/, screen: () => "/watch/library" },
  { path: /^\/watch\/([A-Za-z0-9_-]+)$/, screen: (match) => `/watch/${match[1]}` },
  {
    path: /^\/c\/([^/]+)(?:\/([^/]+))?$/,
    screen: (match) => `/c/${match[1]}${match[2] ? `?tab=${match[2]}` : ""}`,
  },
  { path: /^\/studio\/?$/, screen: () => "/studio" },
  { path: /^\/studio\/analytics\/?$/, screen: () => "/studio/analytics" },
  // A new channel, or one's own by its ID or handle.
  { path: /^\/studio\/channels\/([^/]+)$/, screen: (match) => `/studio/channels/${match[1]}` },
  { path: /^\/studio\/upload$/, screen: () => "/studio/upload" },
  // The editor of one video; `?tab=subtitles` and `?tab=analytics` open on that tab.
  { path: /^\/studio\/videos\/([A-Za-z0-9_-]+)$/, screen: (match) => `/studio/videos/${match[1]}` },
  { path: /^\/playlist\/([^/]+)$/, screen: (match) => `/playlist/${match[1]}` },
  { path: /^\/(?:join\/)?party\/([^/]+)$/, screen: (match) => `/party/${match[1]}` },
] satisfies LinkTarget[];
