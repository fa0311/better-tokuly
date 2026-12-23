import type { LinkTarget } from "#/seams/links";

/** What the address is about (`?sos=`, `?friend=`, …) goes with it: `./subject.ts` reads it. */
export default [{ path: /^\/map$/, screen: () => "/map" }] satisfies LinkTarget[];
