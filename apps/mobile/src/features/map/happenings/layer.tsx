import { GeoJSONSource, Layer, Marker } from "@maplibre/maplibre-react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import {
  type Area,
  agoText,
  arrivals,
  type Cover,
  type Drawn,
  echoPlace,
  type Happening,
  IDLE_MOTION_MS,
  layOut,
  mapLookQuery,
  mayTakeOff,
  nextLayer,
  pinnedChanged,
  pinnedReader,
  stirredBy,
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
import { useTranslation } from "react-i18next";
import { Pressable, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { create } from "zustand";
import { useMe } from "#/features/session/store";
import { useLiveliness } from "#/features/settings/preferences";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { useTheme } from "#/lib/theme";
import type { Crowd } from "../crowds";
import { useActiveSos, useFriendsById } from "../data";
import { useLocations } from "../locations-store";
import { isReplaying, useReplay, useReplaying } from "../replay-store";
import { EchoCard, echoSize } from "./echo";
import {
  along,
  gatheredLines,
  grounder,
  hostsOf,
  LAYERS,
  type Line,
  type LonePin,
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
import { BUTTONS_POINTS, Pop, popLasts } from "./pop";
import { useHappeningSources } from "./sources";
import { EDGE, Ring, Sticker } from "./stickers";
import { popped, shownNow, useHappenings, useShown } from "./store";
import { useWatched } from "./watched";

/** One swing of what bobs, one beat of what is live. */
const SWING_MS = 1_300;
const VOICES_EVERY_MS = 66;
/** From wherever a swing is, back to rest. */
const SETTLES_MS = 400;
/** So many things burst out in a row; the rest is simply there. */
const POPS = 6;
const POP_AFTER_MS = 450;

/** Keeps the layer in step with the pins, the friends and what the features tell; `area`: the ground on screen. */
export function HappeningsSync({ area }: { area: Area | undefined }) {
  const viewerId = useMe()?.user?.id ?? "";
  const queryClient = useQueryClient();
  const { happenings, rooms } = useHappeningSources(viewerId, useWatched(), area);
  const pins = useLocations((state) => state.friends);
  const friendIds = Object.keys(useFriendsById()).sort().join();
  usePops();
  // Things run out and pins grow old by themselves.
  const tick = useNow(10_000);
  // `tick` is the clock that asks again.
  useLayoutEffect(() => {
    useHappenings.setState(({ layer: before, popping }) => {
      const layer = nextLayer(before, {
        viewerId,
        now: Date.now(),
        friendIds: new Set(friendIds.split(",")),
        pins,
        happenings,
        rooms,
      });
      // What left the layer is gone in the middle of its burst, and never bursts out later.
      const there = new Set((isReplaying() ? shownNow() : layer.shown).map(({ id }) => id));
      return { layer, popping: popping.filter((id) => there.has(id)) };
    });
  }, [viewerId, happenings, rooms, pins, friendIds, tick]);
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
  // A replay is no look at what goes on now.
  const watched = useWatched();
  const enabled = !useReplaying() && watched;
  const { data: look } = useQuery({
    ...mapLookQuery(() => api().service(feed.HappeningService)),
    enabled,
  });
  useLayoutEffect(() => {
    useHappenings.setState(({ unseen }) => ({
      unseen: unseenOf(layer.shown, viewerId, look, opened, unseen),
    }));
  }, [layer, viewerId, look, opened]);
  return null;
}

/** In a replay nothing is new. */
const NOTHING_NEW: ReadonlySet<string> = new Set();

interface Ground {
  /** Who stands where now; in a replay those on their way take their place. */
  pins: readonly LonePin[];
  crowds: readonly Crowd[];
  own: Spot | null;
  view: MapView;
  size: { width: number; height: number };
  /** What covers the map at the top: the tabs, the row of today, and the status line. */
  covered: readonly Cover[];
  pinHeight: number;
}

/** An echo's card where the map has room for it. */
interface PlacedEcho {
  placed: Placed;
  size: { width: number; height: number };
}

/** What the layer draws in this view of the map, and where. */
function useDrawn({ view, size, covered, pinHeight, ...live }: Ground): {
  things: Placed[];
  echo: PlacedEcho | null;
  lines: Line[];
} {
  const { t } = useTranslation("map");
  const { fontScale } = useWindowDimensions();
  const viewerId = useMe()?.user?.id ?? "";
  const { calm, popping, unseen, echo } = useHappenings();
  const shown = useShown();
  const replaying = useReplaying();
  const travellers = useReplay((state) => state.moment?.travellers);
  const { data: sos } = useActiveSos();
  if (size.width === 0) return { things: [], echo: null, lines: [] };
  const sosIds = sosUserIds(sos);
  const project = projector(view, size.width, size.height);
  const ground = grounder(view, size.width, size.height);
  const { pins, crowds, own } = replaying
    ? {
        pins: (travellers ?? []).map(({ user, lat, lng }) => ({
          userId: user.id,
          position: { lat, lng },
        })),
        crowds: [],
        own: null,
      }
    : live;
  const hosts = hostsOf({ pins, crowds, own, viewerId, pinHeight, project, ground });
  const drawn = layOut({
    shown,
    hosts,
    sosIds,
    project,
    zoom: view.zoom,
    width: size.width,
    height: size.height,
    covered,
    calm,
    popping: new Set(popping),
    unseen: replaying ? NOTHING_NEW : unseen,
  });
  const card = echo && echoSize(echo.thing, agoText(t, echo.ago), fontScale);
  const place =
    echo &&
    card &&
    echoPlace({
      thing: echo.thing,
      viewerId,
      drawn,
      hosts,
      project,
      width: size.width,
      height: size.height,
      covered,
      buttons: BUTTONS_POINTS,
      card,
    });
  const [placedEcho] = place ? placed([place], hosts, project) : [];
  return {
    things: placed(drawn, hosts, project),
    echo: placedEcho && card ? { placed: placedEcho, size: card } : null,
    lines: gatheredLines(shown, hosts, viewerId, sosIds),
  };
}

/** What the layer draws now: what bursts out is one of it, and an echo stands beside it. */
const useDrawnNow = create<{ things: readonly Placed[]; echo: PlacedEcho | null }>(() => ({
  things: [],
  echo: null,
}));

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
  const { things, echo, lines } = useDrawn(ground);
  const latest = useRef(onOpen);
  useLayoutEffect(() => {
    latest.current = onOpen;
  });
  const open = useCallback((entry: Drawn) => latest.current(entry), []);
  useLayoutEffect(() => {
    useDrawnNow.setState({ things, echo });
  }, [things, echo]);
  const echoDrawn = echo?.placed.entry.top.id ?? null;
  useEffect(() => {
    useHappenings.setState({ echoDrawn });
  }, [echoDrawn]);
  useEffect(
    () => () => {
      useDrawnNow.setState({ things: [], echo: null });
      useHappenings.setState({ echoDrawn: null });
    },
    [],
  );
  const calm = useHappenings((state) => state.calm);
  const still = useLiveliness() === 0;
  const lively = useStirred(useWatched() && !calm && !still);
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

/**
 * Whether the layer moves by itself: for a few seconds after something came or went, the last of
 * what burst out was said, or the map came into view (`IDLE_MOTION_MS`). Then it rests, and an
 * open map draws nothing while nothing happens.
 */
function useStirred(allowed: boolean): boolean {
  const shown = useShown();
  const popping = useHappenings((state) => state.popping);
  const by = `${allowed} ${stirredBy(shown)} ${popping.join()}`;
  const [motion, setMotion] = useState({ by, rested: false });
  if (motion.by !== by) setMotion({ by, rested: false });
  useEffect(() => {
    const timer = setTimeout(() => setMotion({ by, rested: true }), IDLE_MOTION_MS);
    return () => clearTimeout(timer);
  }, [by]);
  return allowed && !motion.rested;
}

/** From 0 to 1 over and over (`back`: and back again) while the layer is lively; back to rest when it is not. */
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
      beat.value = withTiming(0, { duration: SETTLES_MS });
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
      const thing = shownNow().find((other) => other.id === id);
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

/** What was posted here before, for a moment (`Echoes`): over the pins as well. */
export function HappeningEcho(opens: OpensOnMap) {
  const echo = useDrawnNow((state) => state.echo);
  return echo && <EchoCard key={echo.placed.entry.top.id} {...echo} {...opens} />;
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

/** Lets things burst out: they were just posted, or a replay came to them, and somebody looks at the map. */
function usePops(): void {
  const calm = useHappenings((state) => state.calm);
  const watched = useWatched();
  const still = useLiveliness() === 0;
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
      if (!shownNow().some((other) => other.id === id)) return;
      // A day that is played has more to say than can be read: the newest is said.
      useHappenings.setState(({ popping }) => ({ popping: [...popping, id].slice(-POPS) }));
    };
    const burstAll = (things: readonly Happening[]) => {
      for (const [index, { id }] of things.slice(0, POPS).entries())
        later(index * POP_AFTER_MS, () => burst(id));
    };
    const off = useHappenings.subscribe((next, previous) => {
      if (next.layer !== previous.layer && !isReplaying())
        burstAll(arrivals(previous.layer, next.layer, Date.now()));
    });
    const offReplay = useReplay.subscribe(({ passed }, previous) => {
      if (passed !== previous.passed) burstAll(passed);
    });
    return () => {
      off();
      offReplay();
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
