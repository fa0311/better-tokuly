import { GeoJSONSource, Layer } from "@maplibre/maplibre-react-native";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  FOG_COLOURS,
  fogLine,
  fogNote,
  footprintQueries,
  regionSpot,
  topRegion,
} from "@tokuly/core/footprints";
import {
  cellPolygons,
  type FootprintView,
  fogShapes,
  snappedFootprintView,
} from "@tokuly/core/footprints/hexes";
import type { MapPoint } from "@tokuly/core/map";
import { personQuery } from "@tokuly/core/profile";
import { tryAgain } from "@tokuly/core/query";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNameOf } from "#/components/identity";
import { useOnline } from "#/components/offline-note";
import { footprintClient, useFootprintStats, useRecap } from "#/features/footprints/data";
import { useNewLevels } from "#/features/footprints/level-ups";
import { profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { middleOf } from "../happenings";
import { useLayerFailure } from "./failure";
import type { ViewAtRest } from "./layer";
import { useLayerSays } from "./store";

const NO_CELLS: string[] = [];

/**
 * The fog over everything not yet visited, lifted where `userId` (empty = the signed-in account) has
 * been; of one's own what is new since the last look is lit. The cells of the area on screen are
 * asked for again once the map has moved far enough (`snappedFootprintView`).
 */
export function FogLayer({
  userId,
  view,
  onTop,
}: {
  userId: string;
  view: ViewAtRest;
  onTop(center: MapPoint): void;
}) {
  const { i18n } = useTranslation("footprints");
  const { dark } = useTheme();
  const nameOf = useNameOf();
  const online = useOnline();
  const [asked, setAsked] = useState<FootprintView>(() =>
    snappedFootprintView(view.bounds, view.zoom),
  );
  useEffect(() => {
    const next = snappedFootprintView(view.bounds, view.zoom);
    setAsked((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
  }, [view]);
  const cells = useQuery({
    ...footprintQueries.cells(footprintClient, userId, asked),
    placeholderData: keepPreviousData,
  });
  const { data } = cells;
  const error = useLayerFailure(cells, userId);
  const { isFetching: trying } = cells;
  const latest = useRef(cells);
  latest.current = cells;
  const recap = useRecap(!userId);
  const stats = useFootprintStats(userId);
  useNewLevels(userId ? undefined : stats.data);
  const person = useQuery({ ...personQuery(profileClient, userId), enabled: Boolean(userId) });
  const [lng = 0, lat = 0] = middleOf(view.bounds);
  const here = useQuery({
    ...footprintQueries.here(footprintClient, regionSpot({ lat, lng })),
    enabled: !userId,
    placeholderData: keepPreviousData,
  });

  // Once, when somebody's regions are known: to the one they know best.
  const gone = useRef(false);
  const center = userId ? topRegion(stats.data?.regions)?.region?.center : undefined;
  useEffect(() => {
    if (!center || gone.current) return;
    gone.current = true;
    onTop(center);
  }, [center]);

  const note = fogNote(data, { online, error });
  const line = fogLine(i18n, note, {
    count: data?.cells.length ?? 0,
    name: nameOf({ user: person.data?.profile?.user }),
    here: here.data ?? undefined,
    failed: error ? errorMessage(error, { namespace: "footprints" }) : undefined,
  });
  useEffect(() => {
    useLayerSays.setState({
      note,
      line,
      find: null,
      trying,
      retry: () => tryAgain([latest.current]),
    });
  }, [note, line, trying]);

  const palette = FOG_COLOURS[dark ? "dark" : "light"];
  const shapes = useMemo(() => fogShapes(data?.cells ?? NO_CELLS), [data]);
  const fresh = recap.data?.newCells ?? NO_CELLS;
  const lit = useMemo(() => cellPolygons(fresh, data?.resolution), [fresh, data?.resolution]);
  return (
    <>
      <GeoJSONSource id="footprint-fog" data={shapes.fog as never}>
        <Layer
          id="footprint-fog-fill"
          type="fill"
          paint={{
            "fill-color": palette.fog,
            "fill-opacity": palette.fogOpacity,
            "fill-antialias": true,
          }}
        />
      </GeoJSONSource>
      <GeoJSONSource id="footprint-uncovered" data={shapes.uncovered as never}>
        <Layer
          id="footprint-edge-glow"
          type="line"
          paint={{
            "line-color": palette.edge,
            "line-width": 7,
            "line-blur": 6,
            "line-opacity": 0.55,
          }}
        />
        <Layer
          id="footprint-edge"
          type="line"
          paint={{ "line-color": palette.edge, "line-width": 1.5, "line-opacity": 0.9 }}
        />
      </GeoJSONSource>
      <GeoJSONSource id="footprint-fresh" data={lit as never}>
        <Layer
          id="footprint-fresh-fill"
          type="fill"
          paint={{ "fill-color": palette.fresh, "fill-opacity": 0.45 }}
        />
        <Layer
          id="footprint-fresh-edge"
          type="line"
          paint={{ "line-color": palette.fresh, "line-width": 2 }}
        />
      </GeoJSONSource>
    </>
  );
}
