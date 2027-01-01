import { numbersHref, parseShortNumbers } from "@tokuly/core/video/numbers";
import type { LinkTarget } from "#/seams/links";

/**
 * `/shorts` is a page of the みる tab. A shared short or a notification opens the post
 * in the native player; making one, the popular tags, a tag, a sound, the saved ones, one's own, the
 * editor of one and their numbers open their screens.
 */
export default [
  { path: /^\/shorts\/?$/, screen: () => "/shorts?section=shorts" },
  { path: /^\/shorts\/new\/?$/, screen: () => "/shorts/new" },
  { path: /^\/shorts\/tags\/?$/, screen: () => "/shorts/tags" },
  {
    path: /^\/shorts\/tags\/([^/]+)\/?$/,
    screen: (match) => `/shorts/tag/${match[1]}`,
  },
  { path: /^\/shorts\/saved\/?$/, screen: () => "/shorts/saved" },
  { path: /^\/sound\/([^/]+)\/?$/, screen: (match) => `/shorts/sound/${match[1]}` },
  { path: /^\/shorts\/studio\/?$/, screen: () => "/shorts/mine" },
  // Where the shorts' numbers were: they are a tab of the channel's.
  {
    path: /^\/shorts\/studio\/analytics\/?$/,
    takesLink: true,
    screen: (_match, link) =>
      numbersHref(
        parseShortNumbers(
          Object.fromEntries(new URLSearchParams(link.replace(/^[^?]*|#.*$/g, ""))),
        ),
      ),
  },
  { path: /^\/shorts\/studio\/([^/]+)\/?$/, screen: (match) => `/shorts/studio/${match[1]}` },
  {
    path: /^\/shorts\/(?!(?:mine|new|saved|shared|sound|studio|tag|tags|watch)\/?$)([A-Za-z0-9_-]+)\/?$/,
    screen: (match) => `/shorts/shared/${match[1]}`,
  },
] satisfies LinkTarget[];
