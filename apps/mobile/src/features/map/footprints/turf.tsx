import { GeoJSONSource, Layer } from "@maplibre/maplibre-react-native";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { footprintQueries, TURF_FRESH_MS } from "@tokuly/core/footprints";
import { type FootprintView, snappedFootprintView } from "@tokuly/core/footprints/hexes";
import { turfAt, turfLayers, turfNote, turfShapes } from "@tokuly/core/footprints/turf";
import { type ComponentProps, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useOnline } from "#/components/offline-note";
import { footprintClient } from "#/features/footprints/data";
import { useTheme } from "#/lib/theme";
import { useAnotherTry } from "../another-try";
import type { ViewAtRest } from "./layer";
import { useLayerSays } from "./store";

/**
 * The ground the viewer and their friends uncovered, in the colour of who knows it best, as the
 * web's. It is read as the layer opens and whenever the map comes to rest (a new `view`).
 */
export function TurfLayer({ view }: { view: ViewAtRest }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const online = useOnline();
  const [asked, setAsked] = useState<FootprintView>(() =>
    snappedFootprintView(view.bounds, view.zoom),
  );
  const query = useQuery({
    ...footprintQueries.turf(footprintClient, asked),
    placeholderData: keepPreviousData,
  });
  const latest = useRef(query);
  latest.current = query;
  useEffect(() => {
    const next = snappedFootprintView(view.bounds, view.zoom);
    setAsked((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    const { dataUpdatedAt, isFetching, refetch } = latest.current;
    if (!isFetching && Date.now() - dataUpdatedAt > TURF_FRESH_MS) void refetch();
  }, [view]);

  const again = useAnotherTry([query]);
  // What was drawn stays while the next part cannot be read: the line says so.
  const [held, setHeld] = useState(query.data);
  if (query.data && query.data !== held) setHeld(query.data);
  const turf = query.data ?? held;
  const note = turfNote(turf, { online, failed: Boolean(again.error) });
  const { trying } = again;
  const retry = useRef(again.retry);
  retry.current = again.retry;
  useEffect(() => {
    useLayerSays.setState({
      note,
      // Without a connection the bar says so in the place of its note.
      line: note === "offline" ? undefined : t(`turf.note.${note}`),
      find: (at) => turfAt(turf, at),
      trying,
      retry: () => retry.current(),
    });
  }, [note, turf, trying, t]);

  const shapes = useMemo(() => turfShapes(turf, colors), [turf, colors]);
  const layers = turfLayers("turf", turf?.resolution ?? 9, colors.ink, colors.surface);
  return (
    <>
      <GeoJSONSource id="turf" data={shapes.cells as never}>
        {layers.cells.map((layer) => (
          <Layer key={layer.id} {...(layer as ComponentProps<typeof Layer>)} />
        ))}
      </GeoJSONSource>
      <GeoJSONSource id="turf-counts" data={shapes.counts as never}>
        {layers.counts.map((layer) => (
          <Layer key={layer.id} {...(layer as ComponentProps<typeof Layer>)} />
        ))}
      </GeoJSONSource>
    </>
  );
}
