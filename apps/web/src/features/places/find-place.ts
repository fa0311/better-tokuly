import { onDemand } from "#/components/on-demand";

/**
 * The finder for other screens: its code loads when a place is looked for. This module is small on
 * purpose; import it from its file, not through the feature's index.
 */

/** Finds a place for a form; `forOthers`: what others will read. */
export const PickPlaceDialog = onDemand(
  () => import("./place-finder").then((module) => module.PickPlaceDialog),
  "toast",
  "nothing",
);

/** The same field and list inside a dialog of one's own. */
export const PlaceFinder = onDemand(
  () => import("./place-finder").then((module) => module.PlaceFinder),
  "notice",
  "spinner",
);
