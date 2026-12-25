import { glowData, glowLayers, hotSpots } from "@tokuly/core/happenings";
import { useHappenings, useShown } from "../happenings-store";
import { type MapGeoJson, useMapLayer } from "../map-view";

/** The same in both themes, as the tokens `--sun` and `--coral` are. */
const LIGHT = glowLayers("tokuly-glow", { sun: "#ffd23f", coral: "#ff7a59" });

/** A warm light on the ground where much is happening (`hotSpots`); the engine draws it, below the pins. */
export function Glow() {
  const calm = useHappenings((state) => state.calm);
  const shown = useShown();
  // The engine is given it again only when a spot changed, not with every pin that moves.
  const told = JSON.stringify(calm ? [] : hotSpots(shown));
  const data = glowData(JSON.parse(told)) as MapGeoJson;
  useMapLayer("tokuly-glow", data, LIGHT as Parameters<typeof useMapLayer>[2]);
  return null;
}
