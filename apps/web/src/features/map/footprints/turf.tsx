import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { footprintQueries, TURF_FRESH_MS } from "@tokuly/core/footprints";
import {
  type TurfTint,
  turfAt,
  turfLayers,
  turfNote,
  turfShapes,
} from "@tokuly/core/footprints/turf";
import type { MapMouseEvent } from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import { footprintClient } from "#/features/footprints/api";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";
import { closeSheetsOf } from "../footprints-layer";
import { GeoLayer, type GeoLayerStyle } from "../kit";
import { useIsDark, useMap } from "../map-view";
import { useMapUi } from "../ui-store";
import { FootprintsBar } from "./bar";
import { useLayerFailure } from "./failure";
import { useViewAtRest } from "./view";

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

/** Turf for what the map shows, read as the layer opens and whenever the map comes to rest. */
function useTurfHere() {
  const latest = useRef<{ dataUpdatedAt: number; isFetching: boolean; refetch(): unknown }>(null);
  const view = useViewAtRest(() => {
    const read = latest.current;
    if (read && !read.isFetching && Date.now() - read.dataUpdatedAt > TURF_FRESH_MS) read.refetch();
  });
  const query = useQuery({
    ...footprintQueries.turf(footprintClient, view),
    placeholderData: keepPreviousData,
  });
  latest.current = query;
  // What was drawn stays while the next part cannot be read: the line says so.
  const [held, setHeld] = useState(query.data);
  if (query.data && query.data !== held) setHeld(query.data);
  return {
    turf: query.data ?? held,
    failed: Boolean(useLayerFailure(query, "all")),
    query,
  };
}

/**
 * The ground the viewer and their friends uncovered, in the colour of who knows it best; a tap on
 * it says who. The bar says when there is nothing here or nothing came.
 */
export function TurfLayer() {
  const { t } = useTranslation("map");
  const map = useMap();
  const dark = useIsDark();
  const online = useOnline();
  const { turf, failed, query } = useTurfHere();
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
      closeSheetsOf("turf");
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
      <FootprintsBar
        note={note}
        // Without a connection the bar says so in the place of its note.
        line={note === "offline" ? undefined : t(`turf.note.${note}`)}
        cells={shapes.cells.features.length}
        read={query}
      />
    </>
  );
}
