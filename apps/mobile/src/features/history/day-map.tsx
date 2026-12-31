import {
  Camera,
  GeoJSONSource,
  Layer,
  Map as MapLibre,
  Marker,
} from "@maplibre/maplibre-react-native";
import { NO_REPLAY, type Replay, replayRested } from "@tokuly/core/happenings";
import { positionAt, wayShare } from "@tokuly/core/history";
import type { LatLng } from "@tokuly/core/places";
import { memo, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { UserFace } from "#/components/identity";
import { DayPlayer } from "#/features/map/day-player";
import { useMe } from "#/features/session/store";
import { useAppInFront } from "#/lib/app-state";
import { useMapStyle } from "#/lib/map-style";
import { useScreenInFront } from "#/lib/screen-in-front";
import { sticker, useTheme } from "#/lib/theme";
import { NS, useAccountTimeZone } from "./data";

/** A stop of the day to mark on the map: its number in the day and its emoji. */
export interface DayStop {
  id: string;
  position: LatLng;
  order: number;
  emoji: string;
}

/**
 * The day on the app's own map: the way that was gone and the numbered stops, framed on them, with
 * the day's player under it, as the web's. All of the day is there at first; played, or gone to a
 * time, the way is drawn as far as that time. Only the account's own points are on it, never
 * anyone else's position. The map cannot be touched, so the data's credit is written on it.
 */
export function DayMap({
  date,
  replay,
  path,
  stops,
}: {
  date: string;
  /** The day as it is played; without the way when its points have no times. */
  replay: Replay;
  path: LatLng[];
  stops: DayStop[];
}) {
  const { t } = useTranslation(NS);
  const theme = useTheme();
  const mapStyle = useMapStyle();
  const zone = useAccountTimeZone();
  const still = useReducedMotion();
  const [state, setState] = useState(() => replayRested(NO_REPLAY, date, replay));
  // Before the frame is drawn: the day before is not shown on this one's map.
  useLayoutEffect(() => {
    setState((state) => replayRested(state, date, replay));
  }, [date, replay]);
  // What nobody looks at does not play on.
  const app = useAppInFront();
  const screen = useScreenInFront();
  const watched = app && screen;
  useEffect(() => {
    if (!watched) setState((state) => ({ ...state, playing: false }));
  }, [watched]);

  const track = replay.routes[0]?.track;
  const share = useMemo(() => track && wayShare(track), [track]);
  const whole: readonly LatLng[] = track ?? path;
  const points = [...whole, ...stops.map((stop) => stop.position)];
  if (points.length === 0) return null;
  const reached = track ? positionAt(track, state.at) : null;
  const done = share && reached ? share(reached) : 1;
  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  // A single spot gets a little room around it instead of the closest zoom.
  const pad = points.length === 1 ? 0.004 : 0;
  const bounds: [number, number, number, number] = [
    Math.min(...lngs) - pad,
    Math.min(...lats) - pad,
    Math.max(...lngs) + pad,
    Math.max(...lats) + pad,
  ];
  return (
    <View className="overflow-hidden rounded-card bg-surface" style={sticker(theme.colors)}>
      <View testID="history-day-map" pointerEvents="none" className="h-64">
        <MapLibre
          style={{ flex: 1 }}
          mapStyle={mapStyle}
          logo={false}
          attribution={false}
          compass={false}
          dragPan={false}
          touchZoom={false}
          touchRotate={false}
          touchPitch={false}
        >
          <Camera
            initialViewState={{ bounds, padding: { top: 40, right: 40, bottom: 40, left: 40 } }}
          />
          <Way whole={whole} done={done} />
          <Stops stops={stops} />
          {reached && <OwnPin at={reached} />}
        </MapLibre>
        <Text className="absolute right-2 bottom-1 text-[10px] text-ink-soft">© OpenStreetMap</Text>
      </View>
      {whole.length > 1 && (
        <View
          testID="history-day-player"
          accessibilityLabel={t("day.player")}
          className="border-t-2 border-ink px-2 pt-1.5 pb-2"
        >
          <DayPlayer
            state={state}
            onState={setState}
            span={replay.span}
            zone={zone}
            still={still}
            start={
              track ? undefined : (
                <Text numberOfLines={1} className="shrink px-2 text-xs font-bold text-ink-soft">
                  {t("replay.pathOnly")}
                </Text>
              )
            }
          />
        </View>
      )}
    </View>
  );
}

const lineOf = (points: readonly LatLng[]) => ({
  type: "Feature" as const,
  properties: {},
  geometry: {
    type: "LineString" as const,
    coordinates: points.map(({ lng, lat }) => [lng, lat]),
  },
});

const ROUND = { "line-cap": "round", "line-join": "round" } as const;

/**
 * The way that was gone, and over it how far of it the day has come: the whole line again, coloured up
 * to there. The engine takes a new colour at once, but a new line only once nothing changes any more.
 */
function Way({ whole, done }: { whole: readonly LatLng[]; done: number }) {
  const { dark } = useTheme();
  const line = useMemo(() => lineOf(whole), [whole]);
  if (whole.length < 2) return null;
  return (
    <>
      <GeoJSONSource id="history-day-path" data={line}>
        <Layer
          id="history-day-path-line"
          type="line"
          layout={ROUND}
          paint={{
            "line-color": dark ? "#6d6594" : "#b3a7dc",
            "line-width": 4,
            "line-dasharray": [1, 1.6],
          }}
        />
      </GeoJSONSource>
      <GeoJSONSource id="history-day-done" data={line} lineMetrics>
        <Layer
          id="history-day-done-line"
          type="line"
          layout={ROUND}
          paint={{
            "line-width": 4,
            "line-gradient": [
              "step",
              ["line-progress"],
              dark ? "#9a82ff" : "#7c5cff",
              // The end of the line is 1: all of it is behind.
              done < 1 ? done : 2,
              "rgba(0, 0, 0, 0)",
            ],
          }}
        />
      </GeoJSONSource>
    </>
  );
}

/** Where the person was at the moment the day is at. */
function OwnPin({ at }: { at: LatLng }) {
  const me = useMe()?.user;
  if (!me) return null;
  return (
    <Marker id="history-day-me" lngLat={[at.lng, at.lat]} style={{ zIndex: 6 }}>
      <View testID="history-day-me" className="rounded-xl bg-brand p-0.5">
        <UserFace user={me} size="sm" />
      </View>
    </Marker>
  );
}

const Stops = memo(function Stops({ stops }: { stops: DayStop[] }) {
  const { colors } = useTheme();
  return stops.map((stop) => (
    <Marker key={stop.id} id={`stop-${stop.id}`} lngLat={[stop.position.lng, stop.position.lat]}>
      <View
        className="size-9 items-center justify-center rounded-full bg-surface"
        style={sticker(colors, "sm")}
      >
        <Text>{stop.emoji}</Text>
        <View className="absolute -top-1.5 -right-1.5 size-4 items-center justify-center rounded-full border-2 border-ink bg-lime">
          <Text className="text-[8px] font-black text-[#17122b]">{stop.order}</Text>
        </View>
      </View>
    </Marker>
  ));
});
