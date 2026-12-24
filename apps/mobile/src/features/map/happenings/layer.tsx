import { GeoJSONSource, Layer, Marker } from "@maplibre/maplibre-react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import {
  type Area,
  arrivals,
  type Drawn,
  layOut,
  mapLookQuery,
  mayTakeOff,
  nextLayer,
  pinnedChanged,
  pinnedReader,
  unseenOf,
} from "@tokuly/core/happenings";
import { sosUserIds } from "@tokuly/core/map";
import type { FeatureCollection } from "geojson";
import {
  Fragment,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Pressable, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { create } from "zustand";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { useTheme } from "#/lib/theme";
import type { Crowd } from "../crowds";
import { useActiveSos, useFriendsById } from "../data";
import { useLocations } from "../locations-store";
import {
  along,
  gatheredLines,
  hostsOf,
  LAYERS,
  type Line,
  type MapView,
  type Placed,
  placed,
  projector,
  type Spot,
  sameLine,
  samePlaced,
} from "./geometry";
import { Glow } from "./glow";
import { type OpensOnMap, useOpenHappening } from "./open";
import { Pop, popLasts } from "./pop";
import { useHappeningSources } from "./sources";
import { EDGE, Ring, Sticker } from "./stickers";
import { popped, useHappenings } from "./store";
import { useWatched } from "./watched";

/** One swing of what bobs, one beat of what is live. */
const SWING_MS = 1_300;
const VOICES_EVERY_MS = 66;
/** So many things burst out in a row; the rest is simply there. */
const POPS = 6;
const POP_AFTER_MS = 450;

/** Keeps the layer in step with the pins, the friends and what the features tell; `area`: the ground on screen. */
export function HappeningsSync({ area }: { area: Area | undefined }) {
  const viewerId = useMe()?.user?.id ?? "";
  const queryClient = useQueryClient();
  const { happenings, viewerRooms } = useHappeningSources(viewerId, useWatched(), area);
  const pins = useLocations((state) => state.friends);
  const friendIds = Object.keys(useFriendsById()).sort().join();
  usePops();
  // Things run out and pins grow old by themselves.
  const tick = useNow(10_000);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `tick` is the clock that asks again.
  useLayoutEffect(() => {
    useHappenings.setState(({ layer: before, popping }) => {
      const layer = nextLayer(before, {
        viewerId,
        now: Date.now(),
        friendIds: new Set(friendIds.split(",")),
        pins,
        happenings,
        viewerRooms,
      });
      // What left the layer is gone in the middle of its burst, and never bursts out later.
      const there = new Set(layer.shown.map(({ id }) => id));
      return { layer, popping: popping.filter((id) => there.has(id)) };
    });
  }, [viewerId, happenings, viewerRooms, pins, friendIds, tick]);
  // What the server gives of friends goes by who is seen: with that changed, it is asked again.
  useEffect(() => {
    const reader = pinnedReader(queryClient);
    const off = useHappenings.subscribe((next, previous) => {
      if (next.layer !== previous.layer && pinnedChanged(previous.layer, next.layer))
        reader.changed();
    });
    return () => {
      off();
      reader.stop();
    };
  }, [queryClient]);
  return <UnseenSync viewerId={viewerId} />;
}

/** Keeps in step what is new to the viewer; the map being on screen is what counts as looking. */
function UnseenSync({ viewerId }: { viewerId: string }) {
  const layer = useHappenings((state) => state.layer);
  const opened = useHappenings((state) => state.opened);
  const enabled = useWatched();
  const { data: since } = useQuery({
    ...mapLookQuery(() => api().service(feed.HappeningService)),
    enabled,
  });
  useLayoutEffect(() => {
    useHappenings.setState(({ unseen }) => ({
      unseen: unseenOf(layer.shown, viewerId, since, opened, unseen),
    }));
  }, [layer, viewerId, since, opened]);
  return null;
}

interface Ground {
  pins: Parameters<typeof hostsOf>[0]["pins"];
  crowds: readonly Crowd[];
  own: Spot | null;
  view: MapView;
  size: { width: number; height: number };
  /** How far down from the top the tabs cover the map. */
  covered: number;
  pinHeight: number;
}

/** What the layer draws in this view of the map, and where. */
function useDrawn({ pins, crowds, own, view, size, covered, pinHeight }: Ground): {
  things: Placed[];
  lines: Line[];
} {
  const viewerId = useMe()?.user?.id ?? "";
  const { layer, calm, popping, unseen } = useHappenings();
  const { data: sos } = useActiveSos();
  if (size.width === 0) return { things: [], lines: [] };
  const project = projector(view, size.width, size.height);
  const hosts = hostsOf({ pins, crowds, own, viewerId, pinHeight, project });
  const drawn = layOut({
    shown: layer.shown,
    hosts,
    sosIds: sosUserIds(sos),
    project,
    zoom: view.zoom,
    width: size.width,
    height: size.height,
    covered,
    calm,
    popping: new Set(popping),
    unseen,
  });
  return {
    things: placed(drawn, hosts, project),
    lines: gatheredLines(layer.shown, hosts, viewerId),
  };
}

/** What the layer draws now: what bursts out is one of it. */
const useDrawnNow = create<{ things: readonly Placed[] }>(() => ({ things: [] }));

/**
 * What friends do, at their pin or at the place (`@tokuly/core/happenings`, the
 * web's model): rings around the faces, bubbles and badges beside them, lines
 * between those who talk. What has just happened bursts out for a moment
 * (`Pop`).
 *
 * **All that tells what somebody did is a view, as their pin is**: one commit
 * takes both away. The map engine draws what it is told only some time later
 * (new data once its tiles are laid out again, a second or more on a busy
 * phone), so what a friend who just hid had done would outlive their pin.
 *
 * The layout is worked out in here, not in the screen: what happens draws the
 * layer again and leaves the pins alone.
 */
export function HappeningsLayer({
  onOpen,
  ...ground
}: Ground & {
  onOpen(entry: Drawn): void;
}) {
  const { things, lines } = useDrawn(ground);
  const latest = useRef(onOpen);
  useLayoutEffect(() => {
    latest.current = onOpen;
  });
  const open = useCallback((entry: Drawn) => latest.current(entry), []);
  useLayoutEffect(() => {
    useDrawnNow.setState({ things });
  }, [things]);
  useEffect(() => () => useDrawnNow.setState({ things: [] }), []);
  const calm = useHappenings((state) => state.calm);
  const still = useReducedMotion();
  const lively = useWatched() && !calm && !still;
  const swing = useBeat(SWING_MS, lively && things.length > 0, true);
  const beat = useBeat(SWING_MS * 2, lively && things.some(({ entry }) => entry.ring === "live"));
  return (
    <>
      <Glow />
      {lines.map((line) => (
        <Fragment key={line.id}>
          <Rope line={line} />
          <Voices line={line} running={lively} />
        </Fragment>
      ))}
      {things.map(
        ({ entry: { key, ring }, spot, face }) =>
          ring &&
          face && (
            <Marker
              key={`ring ${key}`}
              id={`ring-${key}`}
              lngLat={[spot.lng, spot.lat]}
              offset={face}
              style={{ zIndex: LAYERS.ring }}
            >
              <View testID={`ring-${ring}`} pointerEvents="none" style={RING_BOX}>
                {ring === "live" && lively && <Beat beat={beat} />}
                <Ring ring={ring} />
              </View>
            </Marker>
          ),
      )}
      {things.map((thing) => (
        <Thing key={thing.entry.key} thing={thing} swing={swing} onOpen={open} />
      ))}
    </>
  );
}

/** A bubble or badge on the map. Each push lays all of them out again: those that stay as they are are not drawn anew. */
const Thing = memo(
  function Thing({
    thing: { entry, spot, offset },
    swing,
    onOpen,
  }: {
    thing: Placed;
    swing: SharedValue<number>;
    onOpen(entry: Drawn): void;
  }) {
    return (
      <Marker
        id={`happening-${entry.key}`}
        lngLat={[spot.lng, spot.lat]}
        offset={offset}
        style={{ zIndex: LAYERS.sticker }}
      >
        <Swinging swing={swing}>
          <Sticker entry={entry} />
          <Pressable
            testID="happening"
            // The screen reader has all of it as a list (`HappeningsPanel`), in one place.
            accessible={false}
            onPress={() => onOpen(entry)}
            style={{ position: "absolute", top: EDGE, right: EDGE, bottom: EDGE, left: EDGE }}
          />
        </Swinging>
      </Marker>
    );
  },
  (before, after) =>
    before.swing === after.swing &&
    before.onOpen === after.onOpen &&
    samePlaced(before.thing, after.thing),
);

const BEAT_POINTS = 104;
const RING_BOX = {
  width: BEAT_POINTS,
  height: BEAT_POINTS,
  alignItems: "center",
  justifyContent: "center",
} as const;

/** Up and down, all together. */
function Swinging({ swing, children }: { swing: SharedValue<number>; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: 1.5 - swing.value * 4 }] }));
  return (
    <Animated.View pointerEvents="box-none" style={style}>
      {children}
    </Animated.View>
  );
}

/** Waves that go out from who is live. */
function Beat({ beat }: { beat: SharedValue<number> }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - beat.value),
    transform: [{ scale: 0.54 + 0.46 * beat.value }],
  }));
  return (
    <Animated.View
      style={[
        style,
        {
          position: "absolute",
          width: BEAT_POINTS,
          height: BEAT_POINTS,
          borderRadius: BEAT_POINTS / 2,
          backgroundColor: colors.danger,
        },
      ]}
    />
  );
}

/** From 0 to 1 over and over (`back`: and back again) while the layer is lively; at rest at once when it is not. */
function useBeat(ms: number, lively: boolean, back = false): SharedValue<number> {
  const beat = useSharedValue(0);
  useEffect(() => {
    if (!lively) return;
    beat.value = withRepeat(
      withTiming(1, {
        duration: ms,
        easing: back ? Easing.inOut(Easing.sin) : Easing.out(Easing.quad),
      }),
      -1,
      back,
    );
    return () => {
      cancelAnimation(beat);
      beat.value = 0;
    };
  }, [beat, ms, lively, back]);
  return beat;
}

/**
 * What bursts out right now. It lies over the pins (`MapScreen` puts it after
 * them), and a tap on its card opens the thing it tells of. Several at one pin
 * take turns: each has its time from when it is shown.
 */
export function HappeningPops({
  width,
  ...opens
}: {
  /** The map's, in points. */
  width: number;
} & OpensOnMap) {
  const open = useOpenHappening(opens);
  const things = useDrawnNow((state) => state.things);
  const popping = useHappenings((state) => state.popping);
  const ends = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    for (const [id, end] of ends.current) {
      if (popping.includes(id)) continue;
      clearTimeout(end);
      ends.current.delete(id);
    }
    for (const id of popping) {
      const at = things.find(({ entry }) => entry.things.some((thing) => thing.id === id));
      // Its turn comes when the one before it at this pin is done.
      const waits = at && at.entry.top.id !== id && popping.includes(at.entry.top.id);
      if (waits || ends.current.has(id)) continue;
      const thing = useHappenings.getState().layer.shown.find((other) => other.id === id);
      const lasts = thing ? popLasts(thing) : 0;
      ends.current.set(
        id,
        setTimeout(() => popped(id), lasts),
      );
    }
  }, [things, popping]);
  useEffect(() => {
    const running = ends.current;
    return () => {
      for (const end of running.values()) clearTimeout(end);
      running.clear();
    };
  }, []);
  return things
    .filter(({ entry }) => entry.form === "bubble" && popping.includes(entry.top.id))
    .map((thing) => (
      <Pop
        key={thing.entry.top.id}
        placed={thing}
        width={width}
        onOpen={() => open(thing.entry.top)}
      />
    ));
}

const collection = (features: FeatureCollection["features"]): FeatureCollection => ({
  type: "FeatureCollection",
  features,
});

const at = ({ lng, lat }: Spot) => ({ type: "Point" as const, coordinates: [lng, lat] });

const ROUND = { "line-cap": "round", "line-join": "round" } as const;

/** The line to one person: given to the engine again only when one of its ends moved. */
const Rope = memo(
  function Rope({ line: { id, spots } }: { line: Line }) {
    const { colors } = useTheme();
    const rope = {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: spots.map(({ lng, lat }) => [lng, lat]),
      },
    };
    return (
      <GeoJSONSource id={`happening-line ${id}`} data={collection([rope])}>
        <Layer
          id={`happening-line-ink ${id}`}
          type="line"
          layout={ROUND}
          paint={{ "line-color": colors.ink, "line-width": 8 }}
        />
        <Layer
          id={`happening-line-fill ${id}`}
          type="line"
          layout={ROUND}
          paint={{ "line-color": colors.mint, "line-width": 4 }}
        />
      </GeoJSONSource>
    );
  },
  (before, after) => sameLine(before.line, after.line),
);

/** The voices that run along a line while the two talk: a few points, moved many times a second. */
function Voices({ line: { id, spots }, running }: { line: Line; running: boolean }) {
  const { colors } = useTheme();
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), VOICES_EVERY_MS);
    return () => clearInterval(timer);
  }, [running]);
  const voices = !running
    ? []
    : [0, 1, 2, 3].map((index) => {
        const way = (now / 2_200 + index / 4) % 1;
        return {
          type: "Feature" as const,
          properties: { mine: index % 2 },
          geometry: at(along(spots, index % 2 ? way : 1 - way)),
        };
      });
  return (
    <GeoJSONSource id={`happening-voices ${id}`} data={collection(voices)}>
      <Layer
        id={`happening-voices-dots ${id}`}
        type="circle"
        paint={{
          "circle-radius": 5,
          "circle-color": ["case", ["==", ["get", "mine"], 1], colors.sun, colors.surface],
          "circle-stroke-color": colors.ink,
          "circle-stroke-width": 2,
        }}
      />
    </GeoJSONSource>
  );
}

/** Lets things burst out: they were just posted, and somebody looks at the map. */
function usePops(): void {
  const calm = useHappenings((state) => state.calm);
  const watched = useWatched();
  const still = useReducedMotion();
  const quiet = calm || still || !watched;
  useEffect(() => {
    if (quiet) return;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (ms: number, then: () => void) => {
      const timer = setTimeout(() => {
        timers.delete(timer);
        then();
      }, ms);
      timers.add(timer);
    };
    const burst = (id: string) => {
      const { layer, popping } = useHappenings.getState();
      if (!layer.shown.some((other) => other.id === id)) return;
      useHappenings.setState({ popping: [...popping, id] });
    };
    const off = useHappenings.subscribe((next, previous) => {
      if (next.layer === previous.layer) return;
      const fresh = arrivals(previous.layer, next.layer, Date.now()).slice(0, POPS);
      for (const [index, { id }] of fresh.entries()) later(index * POP_AFTER_MS, () => burst(id));
    });
    return () => {
      off();
      for (const timer of timers) clearTimeout(timer);
      useHappenings.setState({ popping: [] });
    };
  }, [quiet]);
}

/** Opens the one thing there is, or the list of all of them; what of the viewer's is no post is taken off the map there. */
export function useOpenDrawn(
  opens: OpensOnMap & { onList(ids: string[]): void },
): (entry: Drawn) => void {
  const open = useOpenHappening(opens);
  return (entry) => {
    const { viewerId } = useHappenings.getState().layer;
    if (entry.more === 0 && (entry.top.post || !mayTakeOff(entry.top, viewerId))) open(entry.top);
    else opens.onList(entry.things.map((thing) => thing.id));
  };
}
