import type { LinkTarget } from "#/seams/links";

/**
 * The rooms list, every room (`spaces.started`, `spaces.reminder`,
 * `spaces.invited`) open here. A hangout (`/spaces/hangouts/<id>`, and
 * `/hangouts/<id>`, an earlier address of one) is the voice room of a group, on the group's page.
 */
export default [
  { path: /^\/spaces\/?$/, screen: () => "/spaces" },
  {
    path: /^\/(?:spaces\/)?hangouts\/([^/]+)$/,
    screen: (match) => `/chat/${match[1]}/info`,
  },
  { path: /^\/spaces\/([^/]+)$/, screen: (match) => `/spaces/${match[1]}` },
] satisfies LinkTarget[];
