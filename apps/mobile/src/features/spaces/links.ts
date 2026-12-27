import type { LinkTarget } from "#/seams/links";

/**
 * The rooms list, every room (`spaces.started`, `spaces.reminder`,
 * `spaces.invited`) and every hangout (`/spaces/hangouts/<id>`, and
 * `/hangouts/<id>`, an earlier address of one) open here.
 */
export default [
  { path: /^\/spaces\/?$/, screen: () => "/spaces" },
  {
    path: /^\/(?:spaces\/)?hangouts\/([^/]+)$/,
    screen: (match) => `/spaces/hangouts/${match[1]}`,
  },
  { path: /^\/spaces\/([^/]+)$/, screen: (match) => `/spaces/${match[1]}` },
] satisfies LinkTarget[];
