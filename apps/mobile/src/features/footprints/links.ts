import { footprintsPath } from "@tokuly/core/map";
import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * The own and a friend's footprints (`/footprints`, `/footprints?user=<id>`) are a layer of the map;
 * what of them may be seen is the server's call. Other paths under it are web-only.
 */
export default [
  {
    path: /^\/footprints\/?$/,
    takesLink: true,
    screen: (_match, link) =>
      footprintsPath(new URLSearchParams(link.replace(/^[^?]*|#.*$/g, "")).get("user") || "me"),
  },
  { path: /^\/footprints\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
