import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fogLine, fogNote, footprintQueries, regionSpot, topRegion } from "@tokuly/core/footprints";
import { cellPolygons, fogShapes } from "@tokuly/core/footprints/hexes";
import { personQuery } from "@tokuly/core/profile";
import { useEffect, useMemo, useRef } from "react";
import { useNameOf } from "#/components/identity";
import { footprintClient } from "#/features/footprints/api";
import { useNewLevels } from "#/features/footprints/level-ups";
import { useRecap } from "#/features/footprints/recap";
import { profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";
import { useFlyTo } from "../camera";
import { GeoLayer } from "../kit";
import { useIsDark, useMap } from "../map-view";
import { useMapValue } from "../pins";
import { FootprintsBar } from "./bar";
import { useViewAtRest } from "./view";

/**
 * Colours of the fog on the map canvas. The map draws with its own style
 * language, which cannot read the app's CSS tokens, so they are repeated
 * here: ink for the fog, lime for the edge of what has been uncovered.
 */
const FOG = {
  light: { fog: "#3a2f6b", fogOpacity: 0.5, edge: "#7c5cff", fresh: "#c6f24e" },
  dark: { fog: "#05040a", fogOpacity: 0.62, edge: "#c6f24e", fresh: "#c6f24e" },
} as const;

/**
 * The fog over everything not yet visited, lifted where `userId` (empty = me) has been; of one's own
 * what is new since the last look is lit. Somebody else's map goes to the region they know best.
 */
export function FogLayer({ userId }: { userId: string }) {
  const { i18n } = useTranslation("footprints");
  const nameOf = useNameOf();
  const dark = useIsDark();
  const online = useOnline();
  const view = useViewAtRest();
  const cells = useQuery({
    ...footprintQueries.cells(footprintClient, userId, view),
    placeholderData: keepPreviousData,
  });
  const recap = useRecap(!userId);
  const stats = useQuery(footprintQueries.stats(footprintClient, userId));
  useNewLevels(userId ? undefined : stats.data);
  const person = useQuery({ ...personQuery(profileClient, userId), enabled: Boolean(userId) });
  useFlyToTop(userId ? stats.data?.regions : undefined);
  const here = useRegionHere(!userId);

  const palette = dark ? FOG.dark : FOG.light;
  const { data, error } = cells;
  const fresh = recap.data?.newCells;
  const shapes = useMemo(() => fogShapes(data?.cells ?? []), [data]);
  const lit = useMemo(() => cellPolygons(fresh ?? [], data?.resolution), [fresh, data?.resolution]);
  const note = fogNote(data, { online, error });
  const count = data?.cells.length ?? 0;
  return (
    <>
      <GeoLayer
        id="footprint-fog"
        data={shapes.fog}
        layers={[
          {
            id: "footprint-fog-fill",
            type: "fill",
            paint: {
              "fill-color": palette.fog,
              "fill-opacity": palette.fogOpacity,
              "fill-antialias": true,
            },
          },
        ]}
      />
      <GeoLayer
        id="footprint-uncovered"
        data={shapes.uncovered}
        layers={[
          {
            id: "footprint-edge-glow",
            type: "line",
            paint: {
              "line-color": palette.edge,
              "line-width": 7,
              "line-blur": 6,
              "line-opacity": 0.55,
            },
          },
          {
            id: "footprint-edge",
            type: "line",
            paint: { "line-color": palette.edge, "line-width": 1.5, "line-opacity": 0.9 },
          },
        ]}
      />
      <GeoLayer
        id="footprint-fresh"
        data={lit}
        layers={[
          {
            id: "footprint-fresh-fill",
            type: "fill",
            paint: { "fill-color": palette.fresh, "fill-opacity": 0.45 },
          },
          {
            id: "footprint-fresh-edge",
            type: "line",
            paint: { "line-color": palette.fresh, "line-width": 2 },
          },
        ]}
      />
      <FootprintsBar
        note={note}
        line={fogLine(i18n, note, {
          count,
          name: nameOf({ user: person.data?.profile?.user }),
          here,
          failed: errorMessage(cells.error, { namespace: "footprints" }),
        })}
        cells={count}
        retry={() => void cells.refetch()}
      />
    </>
  );
}

/** The region under the middle of the map, and how much of it is mine. */
function useRegionHere(mine: boolean) {
  const map = useMap();
  const [lat = 0, lng = 0] = useMapValue(() => {
    const spot = regionSpot(map.getCenter());
    return `${spot.lat},${spot.lng}`;
  }, "moveend")
    .split(",")
    .map(Number);
  const { data } = useQuery({
    ...footprintQueries.here(footprintClient, { lat, lng }),
    enabled: mine,
    placeholderData: keepPreviousData,
  });
  return data ?? undefined;
}

/** Once, when somebody's regions are known: to the one they know best. */
function useFlyToTop(regions: Parameters<typeof topRegion>[0]): void {
  const flyTo = useFlyTo();
  const gone = useRef(false);
  const center = topRegion(regions)?.region?.center;
  useEffect(() => {
    if (!center || gone.current) return;
    gone.current = true;
    flyTo(center.lng, center.lat, 8, 8);
  }, [center]);
}
