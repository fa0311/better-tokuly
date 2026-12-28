import type { LinkTarget } from "#/seams/links";

/** A day of one's own past, at its address and at the earlier one of the history. */
export default [
  {
    path: /^\/(?:lookback|history)\/(\d{4}-\d{2}-\d{2})\/?$/,
    screen: (match) => `/lookback/${match[1]}`,
  },
] satisfies LinkTarget[];
