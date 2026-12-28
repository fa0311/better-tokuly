import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { footprintQueries, TURF_FRESH_MS } from "@tokuly/core/footprints";
import { snappedFootprintView } from "@tokuly/core/footprints/hexes";
import {
  type TurfTint,
  turfAt,
  turfLayers,
  turfNote,
  turfShapes,
} from "@tokuly/core/footprints/turf";
import type { Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "#/lib/api";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";
import { GeoLayer, type GeoLayerStyle } from "../kit";
import { useIsDark, useMap } from "../map-view";
import { MapStateBar } from "../state-bar";
import { setTurf } from "../turf-store";
import { useMapUi } from "../ui-store";

/** The tokens of the same names (`tokens.css`), which the map canvas cannot read. */
const TINTS: Record<TurfTint, string> = {
  brand: "#7859f7",
  lime: "#c6f24e",
  pink: "#ff5c9d",
  sky: "#4fc3ff",
  sun: "#ffd23f",
  coral: "#ff7a59",
  mint: "#3ddc97",
};
const INK = { light: "#17122b", dark: "#f6f3ff" } as const;
const HALO = { light: "#ffffff", dark: "#17132a" } as const;

function viewOf(map: MapLibreMap) {
  const bounds = map.getBounds();
  return snappedFootprintView(
    [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
    map.getZoom(),
  );
}

/** Turf for what the map shows, read as the layer opens and whenever the map comes to rest. */
function useTurfHere() {
  const map = useMap();
  const [view, setView] = useState(() => viewOf(map));
  const query = useQuery({
    ...footprintQueries.turf(() => api().service(geo.FootprintService), view),
    placeholderData: keepPreviousData,
  });
  const latest = useRef(query);
  latest.current = query;
  useEffect(() => {
    const rest = () => {
      const next = viewOf(map);
      setView((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
      const { dataUpdatedAt, isFetching, refetch } = latest.current;
      if (!isFetching && Date.now() - dataUpdatedAt > TURF_FRESH_MS) void refetch();
    };
    map.on("moveend", rest);
    return () => {
      map.off("moveend", rest);
    };
  }, [map]);
  // What was drawn stays while the next part cannot be read: the line says so.
  const [held, setHeld] = useState(query.data);
  if (query.data && query.data !== held) setHeld(query.data);
  return {
    turf: query.data ?? held,
    failed: query.error !== null,
    retry: () => void query.refetch(),
  };
}

/**
 * The ground the viewer and their friends uncovered, in the colour of who knows it best; a tap on
 * it says who. The bar says when there is nothing here or nothing came.
 */
export function TurfLayer() {
  const { t } = useTranslation(["map", "common"]);
  const map = useMap();
  const dark = useIsDark();
  const online = useOnline();
  const { turf, failed, retry } = useTurfHere();
  const shapes = useMemo(() => turfShapes(turf, TINTS), [turf]);
  const theme = dark ? "dark" : "light";
  const resolution = turf?.resolution ?? 9;
  const layers = turfLayers("tokuly-turf", resolution, INK[theme], HALO[theme]);
  const note = turfNote(turf, { online, failed });

  const latest = useRef(turf);
  latest.current = turf;
  useEffect(() => {
    const tap = (event: MapMouseEvent) => {
      if (event.originalEvent.target !== map.getCanvas()) return;
      // A tap beside another sheet only closes that one.
      const top = useMapUi.getState().stack.at(-1);
      if (top && top.kind !== "turf") return;
      const spot = turfAt(latest.current, event.lngLat);
      // After the open sheet has taken the same tap as one outside it.
      if (spot) queueMicrotask(() => useMapUi.getState().open({ kind: "turf", spot }));
    };
    map.on("click", tap);
    return () => {
      map.off("click", tap);
    };
  }, [map]);

  return (
    <>
      <GeoLayer id="tokuly-turf" data={shapes.cells} layers={layers.cells as GeoLayerStyle[]} />
      <GeoLayer
        key={`${resolution}:${theme}`}
        id="tokuly-turf-counts"
        data={shapes.counts}
        layers={layers.counts as GeoLayerStyle[]}
      />
      <MapStateBar
        state="turf"
        // Without a connection the bar says so in the place of its note.
        note={note === "offline" ? undefined : t(`turf.note.${note}`)}
        failed={note === "failed"}
        action={
          note === "failed" && (
            <button
              type="button"
              data-testid="turf-retry"
              onClick={retry}
              className="h-11 shrink-0 rounded-full px-3 text-xs font-black text-brand hover:bg-surface-2"
            >
              {t("common:actions.retry")}
            </button>
          )
        }
        data-state={note}
        data-cells={shapes.cells.features.length}
        onLeave={() => setTurf(false)}
      />
    </>
  );
}
