import { snappedFootprintView } from "@tokuly/core/footprints/hexes";
import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { useMap } from "../map-view";

function viewOf(map: MapLibreMap) {
  const bounds = map.getBounds();
  return snappedFootprintView(
    [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
    map.getZoom(),
  );
}

/** The part of the map to read cells for, as it last came to rest; `onRest` hears each time. */
export function useViewAtRest(onRest?: () => void) {
  const map = useMap();
  const [view, setView] = useState(() => viewOf(map));
  const heard = useRef(onRest);
  heard.current = onRest;
  useEffect(() => {
    const rest = () => {
      const next = viewOf(map);
      setView((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
      heard.current?.();
    };
    map.on("moveend", rest);
    return () => {
      map.off("moveend", rest);
    };
  }, [map]);
  return view;
}
