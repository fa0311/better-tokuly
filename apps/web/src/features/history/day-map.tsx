import { NO_REPLAY, type Replay, replayRested } from "@tokuly/core/happenings";
import { positionAt } from "@tokuly/core/history";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "#/components/ui/avatar";
import { cameraMs, FitTo, GeoLayer, MapFrame, Pin, useIsDark, useMap } from "#/features/map";
import { DayPlayer } from "#/features/map/day-player";
import { DEFAULT_CENTER, type LatLng } from "#/features/places";
import { useAccountTimeZone } from "#/lib/account-time";
import { dopamineFactor } from "#/lib/appearance";
import { cn } from "#/lib/cn";
import { useMediaQuery } from "#/lib/media-query";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";

/** A stop of the day to mark on the map. */
export interface DayStop {
  id: string;
  position: LatLng;
  /** Its number in the day's order. */
  order: number;
  emoji: string;
  name: string;
}

/** A line through the points as GeoJSON; nothing at all for fewer than two. */
const line = (points: readonly LatLng[]) => ({
  type: "FeatureCollection" as const,
  features:
    points.length < 2
      ? []
      : [
          {
            type: "Feature" as const,
            properties: {},
            geometry: {
              type: "LineString" as const,
              coordinates: points.map((point) => [point.lng, point.lat] as [number, number]),
            },
          },
        ],
});

/**
 * The map of a day: the way that was gone and the stops in order, with the day's player under it.
 * All of the day is there at first; played, or gone to a time, it is drawn as far as that time. A
 * way without times (`path` only) is simply drawn; without either, the stops stand alone.
 */
export function DayMap({
  date,
  replay,
  path,
  stops,
  focus,
  onStop,
  className,
}: {
  date: string;
  /** The day as it is played; without the way when its points have no times. */
  replay: Replay;
  path: LatLng[];
  stops: DayStop[];
  /** The stop to bring into view (picked in the timeline). */
  focus: { id: string; nonce: number } | null;
  onStop(id: string): void;
  className?: string;
}) {
  const { t } = useTranslation("history");
  const zone = useAccountTimeZone();
  const still = useMediaQuery("(prefers-reduced-motion: reduce)") || dopamineFactor() <= 0;
  const [state, setState] = useState(() => replayRested(NO_REPLAY, date, replay));
  // Before the frame is drawn: the day before is not shown on this one's map.
  useLayoutEffect(() => {
    setState((state) => replayRested(state, date, replay));
  }, [date, replay]);
  const track = replay.routes[0]?.track;
  const whole: readonly LatLng[] = track ?? path;
  const reached = track ? positionAt(track, state.at) : null;
  const done = track && reached ? [...track.slice(0, reached.index + 1), reached] : whole;
  const all = [...whole, ...stops.map((stop) => stop.position)];
  return (
    <div className={cn("flex flex-col overflow-hidden bg-surface", className)}>
      <MapFrame center={all[0] ?? DEFAULT_CENTER} zoom={14} className="min-h-0 flex-1">
        <FitTo points={all} fitKey={`${date}:${all.length}`} padding={64} />
        <Way whole={whole} done={done} reached={reached} />
        <Stops stops={stops} onStop={onStop} />
        <Focus stops={stops} focus={focus} />
      </MapFrame>
      {whole.length > 1 && (
        <section
          aria-label={t("day.player")}
          className="border-t-[2.5px] border-ink px-2 pt-1.5 pb-2"
          data-testid="day-route"
          data-points={whole.length}
          data-timed={track !== undefined}
        >
          <DayPlayer
            state={state}
            onState={setState}
            span={replay.span}
            zone={zone}
            still={still}
            start={
              !track && (
                <p className="truncate px-2 text-xs font-bold text-ink-soft">
                  {t("replay.pathOnly")}
                </p>
              )
            }
          />
        </section>
      )}
    </div>
  );
}

const Stops = memo(function Stops({
  stops,
  onStop,
}: {
  stops: DayStop[];
  onStop(id: string): void;
}) {
  return stops.map((stop) => (
    <Pin key={stop.id} position={stop.position} zIndex={3}>
      <button
        type="button"
        onClick={() => onStop(stop.id)}
        aria-label={`${stop.order}. ${stop.name}`}
        className="group flex flex-col items-center outline-none"
      >
        <span className="sticker relative grid size-11 place-items-center rounded-2xl bg-surface text-xl transition-transform duration-200 ease-bounce group-hover:scale-110">
          {stop.emoji}
          <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-[10px] font-black text-[#17122b]">
            {stop.order}
          </span>
        </span>
        <span className="h-2 w-[3px] bg-ink" aria-hidden />
      </button>
    </Pin>
  ));
});

function Focus({
  stops,
  focus,
}: {
  stops: DayStop[];
  focus: { id: string; nonce: number } | null;
}) {
  const map = useMap();
  const latest = useRef(stops);
  latest.current = stops;
  useEffect(() => {
    const stop = focus && latest.current.find((candidate) => candidate.id === focus.id);
    if (stop)
      map.easeTo({
        center: [stop.position.lng, stop.position.lat],
        zoom: Math.max(map.getZoom(), 15),
        duration: cameraMs(600),
      });
  }, [map, focus]);
  return null;
}

/** The way that was gone, how far of it the day has come, and who went it. */
function Way({
  whole,
  done,
  reached,
}: {
  whole: readonly LatLng[];
  done: readonly LatLng[];
  reached: LatLng | null;
}) {
  const dark = useIsDark();
  const me = useMe();
  const colour = dark
    ? { rest: "#6d6594", done: "#c6f24e", casing: "#0d0b14" }
    : { rest: "#b3a7dc", done: "#7c5cff", casing: "#ffffff" };
  const rest = useMemo(() => line(whole), [whole]);
  return (
    <>
      <GeoLayer
        id="day-route"
        data={rest}
        layers={[
          {
            id: "day-route-casing",
            type: "line",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": colour.casing, "line-width": 8, "line-opacity": 0.9 },
          },
          {
            id: "day-route-rest",
            type: "line",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": colour.rest, "line-width": 4, "line-dasharray": [1, 1.6] },
          },
        ]}
      />
      <GeoLayer
        id="day-route-done"
        data={line(done)}
        layers={[
          {
            id: "day-route-done-line",
            type: "line",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": colour.done, "line-width": 5 },
          },
        ]}
      />
      {reached && me?.user && (
        <Pin position={reached} anchor="center" zIndex={6}>
          <span className="sticker-sm block rounded-xl bg-brand p-[2px]">
            <Avatar user={me.user} size="sm" className="block" />
          </span>
        </Pin>
      )}
    </>
  );
}
