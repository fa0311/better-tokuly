import type { FootprintsOf, MapPoint } from "@tokuly/core/map";
import { useEffect } from "react";
import { FogLayer } from "./fog";
import { NOTHING_SAID, useLayerSays } from "./store";
import { TurfLayer } from "./turf";

/** What the map shows when it comes to rest: west, south, east, north. */
export interface ViewAtRest {
  bounds: readonly [number, number, number, number];
  zoom: number;
}

/** あしあと on the live map: one person's cells out of the fog, or everyone's in their colours. */
export function FootprintsLayer({
  of,
  view,
  onTop,
}: {
  of: FootprintsOf;
  view: ViewAtRest;
  /** Somebody else's: where the region they know best is. */
  onTop(center: MapPoint): void;
}) {
  useEffect(() => () => useLayerSays.setState(NOTHING_SAID), []);
  if (of === "all") return <TurfLayer view={view} />;
  return <FogLayer key={of} userId={of === "me" ? "" : of} view={view} onTop={onTop} />;
}
