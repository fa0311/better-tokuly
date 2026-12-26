import { GeoJSONSource, Layer } from "@maplibre/maplibre-react-native";
import { memo } from "react";
import type { Spot } from "./geometry";

const ROUND = { "line-cap": "round", "line-join": "round" } as const;

/** A way somebody went, as the web's `RouteLine`; given to the engine again only when it is another one. */
export const WayLine = memo(function WayLine({
  id,
  points,
  dashed = false,
}: {
  id: string;
  points: readonly Spot[];
  /** A way nobody went: only where it leads. */
  dashed?: boolean;
}) {
  return (
    <GeoJSONSource
      id={id}
      data={{
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: points.map(({ lng, lat }) => [lng, lat]) },
      }}
    >
      <Layer
        id={`${id}-casing`}
        type="line"
        layout={ROUND}
        paint={{ "line-color": "#17122b", "line-width": 8, "line-opacity": dashed ? 0 : 0.9 }}
      />
      <Layer
        id={`${id}-line`}
        type="line"
        layout={ROUND}
        paint={{
          "line-color": "#7c5cff",
          "line-width": 5,
          ...(dashed && { "line-dasharray": [1, 1.6] }),
        }}
      />
    </GeoJSONSource>
  );
});
