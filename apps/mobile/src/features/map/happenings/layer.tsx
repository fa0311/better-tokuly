import { GeoJSONSource, Images, Layer } from "@maplibre/maplibre-react-native";
import { arrivals, type Drawn, layOut, nextLayer } from "@tokuly/core/happenings";
import type { FeatureCollection } from "geojson";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";
import { useMe } from "#/features/session/store";
import { useAppInFront } from "#/lib/app-state";
import { useNow } from "#/lib/clock";
import { useScreenInFront } from "#/lib/screen-in-front";
import { useTheme } from "#/lib/theme";
import type { Crowd } from "../crowds";
import { useFriendsById } from "../data";
import { useLocations } from "../locations-store";
import {
  along,
  gatheredLines,
  hostsOf,
  type MapView,
  type Placed,
  placed,
  projector,
  type Spot,
} from "./geometry";
import { openHappening } from "./open";
import { Pop, popLasts } from "./pop";
import { useHappeningSources } from "./sources";
import { lookOf, ringLook, type Sprite, useDrawnNow, useSpriteOf, useSprites } from "./sprites";
import { popped, useHappenings } from "./store";

/** One swing of what bobs, one beat of what is live. */
const SWING_MS = 1_300;
const VOICES_EVERY_MS = 66;
/** So many things burst out in a row; the rest is simply there. */
const POPS = 6;
const POP_AFTER_MS = 450;
/** By then a picture is decoded: at once on most phones, later on a busy one. */
const DECODED_MS = [200, 800, 2_500];
/** So long a replaced picture stays with the map. */
const REPLACED_MS = 6_000;
const NO_SOS: ReadonlySet<string> = new Set();

/** Whether the map is what the person looks at: nothing on it moves or asks otherwise. */
function useWatched(): boolean {
  const app = useAppInFront();
  const screen = useScreenInFront();
  return app && screen;
}

/** Keeps the layer in step with the pins, the friends and what the features tell. */
export function HappeningsSync() {
  const viewerId = useMe()?.user?.id ?? "";
  const { happenings, withdrawn, viewerRooms } = useHappeningSources(viewerId, useWatched());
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
        withdrawn,
        viewerRooms,
      });
      // What left the layer is gone in the middle of its burst, and never bursts out later.
      const there = new Set(layer.shown.map(({ id }) => id));
      return { layer, popping: popping.filter((id) => there.has(id)) };
    });
  }, [viewerId, happenings, withdrawn, viewerRooms, pins, friendIds, tick]);
  return null;
}

interface Ground {
  pins: Parameters<typeof hostsOf>[0]["pins"];
  crowds: readonly Crowd[];
  own: Spot | null;
  view: MapView;
  size: { width: number; height: number };
  pinHeight: number;
}

/** What the layer draws in this view of the map, and where. */
function useDrawn({ pins, crowds, own, view, size, pinHeight }: Ground): {
  things: Placed[];
  lines: Spot[][];
} {
  const viewerId = useMe()?.user?.id ?? "";
  const { layer, calm, popping } = useHappenings();
  if (size.width === 0) return { things: [], lines: [] };
  const project = projector(view, size.width, size.height);
  const hosts = hostsOf({ pins, crowds, own, viewerId, pinHeight, project });
  const drawn = layOut({
    shown: layer.shown,
    hosts,
    // The app draws no SOS on its pins yet, so nothing gives way to one.
    sosIds: NO_SOS,
    project,
    zoom: view.zoom,
    width: size.width,
    height: size.height,
    calm,
    popping: new Set(popping),
  });
  return {
    things: placed(drawn, hosts, project),
    lines: gatheredLines(layer.shown, hosts, viewerId),
  };
}

/**
 * What friends do, drawn by the map engine at their pin or at the place
 * (`@tokuly/core/happenings`, the web's model): rings and lines below the
 * pins, bubbles beside them. The engine keeps them on the ground while the
 * camera moves; JavaScript speaks to it only when something changes. What has
 * just happened bursts out as a view of its own for a moment (`Pop`).
 *
 * The layout is worked out in here, not in the screen: what happens draws the
 * layer again and leaves the pins, views each, alone.
 */
export function HappeningsLayer({
  onOpen,
  ...ground
}: Ground & {
  onOpen(entry: Drawn): void;
}) {
  const { things, lines } = useDrawn(ground);
  useLayoutEffect(() => {
    useDrawnNow.setState({ things });
  }, [things]);
  useEffect(() => () => useDrawnNow.setState({ things: [] }), []);
  return <Engine things={things} lines={lines} onOpen={onOpen} />;
}

function Engine({
  things,
  lines,
  onOpen,
}: {
  things: readonly Placed[];
  lines: readonly Spot[][];
  onOpen(entry: Drawn): void;
}) {
  const { colors } = useTheme();
  const calm = useHappenings((state) => state.calm);
  const still = useReducedMotion();
  const lively = useWatched() && !calm && !still;
  const pictures = useKeptPictures();
  const laid = useLaidOut();
  const spriteOf = useSpriteOf();
  const swing = useSwing(lively && things.length > 0);

  // A bubble stays under the card that pops: the engine shows it a moment after it is told to.
  const bubbles = featuresOf(things, laid, ({ entry }) => spriteOf(lookOf(entry))?.name);
  const rings = ringsOf(things, laid, (ring) => spriteOf(ringLook(ring))?.name);
  const beats = rings.features.filter((ring) => ring.properties?.kind === "live");
  const faceLift = beats[0]?.properties?.offset?.[1] ?? 0;

  return (
    <>
      {pictures.map(({ name, uri, scale }) => (
        <Images key={name} images={{ [name]: { source: { uri, scale } } }} />
      ))}
      <GeoJSONSource id="happening-lines" data={linesOf(lines)}>
        <Layer
          id="happening-lines-ink"
          type="line"
          layout={{ "line-cap": "round", "line-join": "round" }}
          paint={{ "line-color": colors.ink, "line-width": 8 }}
        />
        <Layer
          id="happening-lines-fill"
          type="line"
          layout={{ "line-cap": "round", "line-join": "round" }}
          paint={{ "line-color": colors.mint, "line-width": 4 }}
        />
      </GeoJSONSource>
      <Voices lines={lines} running={lively} />
      <GeoJSONSource id="happening-rings" data={rings}>
        <Layer
          id="happening-beat"
          type="circle"
          filter={["==", ["get", "kind"], "live"]}
          paint={{
            "circle-color": colors.danger,
            "circle-translate": [0, faceLift],
            "circle-radius": swing ? 52 : 28,
            "circle-opacity": !lively || swing ? 0 : 0.5,
            // Out slowly, back at once and unseen.
            "circle-radius-transition": { duration: swing ? SWING_MS : 0, delay: 0 },
            "circle-opacity-transition": { duration: swing ? SWING_MS : 0, delay: 0 },
          }}
        />
        <Layer
          id="happening-ring"
          type="symbol"
          layout={{
            "icon-image": ["get", "image"],
            "icon-offset": ["get", "offset"],
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
          }}
        />
      </GeoJSONSource>
      <GeoJSONSource
        id="happenings"
        data={bubbles}
        onPress={(event) => {
          event.stopPropagation();
          const key = event.nativeEvent.features[0]?.properties?.key;
          const hit = things.find(({ entry }) => entry.key === key);
          if (hit) onOpen(hit.entry);
        }}
      >
        <Layer
          id="happening-bubbles"
          type="symbol"
          layout={{
            "icon-image": ["get", "image"],
            "icon-offset": ["get", "offset"],
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
            "symbol-sort-key": ["get", "order"],
          }}
          paint={{
            "icon-translate": [0, lively ? (swing ? -2.5 : 1.5) : 0],
            "icon-translate-transition": { duration: SWING_MS, delay: 0 },
          }}
        />
      </GeoJSONSource>
    </>
  );
}

/**
 * What bursts out right now. It lies over the pins (`MapScreen` puts it after
 * them), and a tap on its card opens the thing it tells of. Several at one pin
 * take turns: each has its time from when it is shown.
 */
export function HappeningPops({
  width,
  onReel,
}: {
  /** The map's, in points. */
  width: number;
  onReel(userId: string): void;
}) {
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
        onOpen={() => openHappening(thing.entry.top, onReel)}
      />
    ));
}

const collection = (features: FeatureCollection["features"]): FeatureCollection => ({
  type: "FeatureCollection",
  features,
});

const at = ({ lng, lat }: Spot) => ({ type: "Point" as const, coordinates: [lng, lat] });

function featuresOf(
  things: readonly Placed[],
  laid: number,
  imageOf: (thing: Placed) => string | undefined,
): FeatureCollection {
  return collection(
    things.flatMap((thing, index) => {
      const image = imageOf(thing);
      if (!image) return [];
      const { entry, spot, offset } = thing;
      // The most urgent comes first and is drawn last, over the others.
      const properties = { key: entry.key, image, offset, laid, order: -index };
      return [{ type: "Feature" as const, id: entry.key, properties, geometry: at(spot) }];
    }),
  );
}

function ringsOf(
  things: readonly Placed[],
  laid: number,
  imageOf: (ring: "live" | "story") => string | undefined,
): FeatureCollection {
  return collection(
    things.flatMap(({ entry: { ring, key }, spot, face }) => {
      const image = ring && imageOf(ring);
      if (!image || !face) return [];
      const properties = { kind: ring, image, offset: face, laid };
      return [{ type: "Feature" as const, id: key, properties, geometry: at(spot) }];
    }),
  );
}

function linesOf(lines: readonly Spot[][]): FeatureCollection {
  return collection(
    lines.map((line) => ({
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: line.map(({ lng, lat }) => [lng, lat]),
      },
    })),
  );
}

/** Voices run along the lines between those who talk. */
function Voices({ lines, running }: { lines: readonly Spot[][]; running: boolean }) {
  const { colors } = useTheme();
  const moving = running && lines.length > 0;
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => setNow(Date.now()), VOICES_EVERY_MS);
    return () => clearInterval(timer);
  }, [moving]);
  const dots = !moving
    ? []
    : lines.flatMap((line) =>
        [0, 1, 2, 3].map((index) => {
          const way = (now / 2_200 + index / 4) % 1;
          return {
            type: "Feature" as const,
            properties: { mine: index % 2 },
            geometry: at(along(line, index % 2 ? way : 1 - way)),
          };
        }),
      );
  return (
    <GeoJSONSource id="happening-voices" data={collection(dots)}>
      <Layer
        id="happening-voices-dots"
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

/**
 * The pictures the map holds: those there are, and for a moment those they
 * took the place of. The engine lays a bubble out with its new picture some
 * time after it is told to; without the old one it would be empty until then.
 * A picture no feature names is never seen. They keep their order: one that
 * moved among the map's children would be taken out of the style and put back.
 */
function useKeptPictures(): readonly Sprite[] {
  const sprites = useSprites();
  const [kept, setKept] = useState<readonly Sprite[]>([]);
  useEffect(() => {
    const there = Object.values(sprites);
    const names = new Set(there.map(({ name }) => name));
    setKept((before) => withNew(before, there));
    const timer = setTimeout(
      () => setKept((before) => before.filter(({ name }) => names.has(name))),
      REPLACED_MS,
    );
    return () => clearTimeout(timer);
  }, [sprites]);
  return withNew(kept, Object.values(sprites));
}

/**
 * Counts up after pictures came, and the features carry the count. The library
 * puts an empty picture in the style until it has decoded the real one, and
 * the engine does not lay out again when that takes its place: what was laid
 * out in between would stay empty. It tells nobody when it is done.
 */
function useLaidOut(): number {
  const sprites = useSprites();
  const [laid, setLaid] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: new pictures are what starts it.
  useEffect(() => {
    const timers = DECODED_MS.map((ms) => setTimeout(() => setLaid((count) => count + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [sprites]);
  return laid;
}

function withNew(before: readonly Sprite[], there: readonly Sprite[]): readonly Sprite[] {
  const names = new Set(before.map(({ name }) => name));
  return [...before, ...there.filter(({ name }) => !names.has(name))];
}

/** Back and forth while the layer is lively; the engine moves smoothly from one side to the other. */
function useSwing(lively: boolean): boolean {
  const [side, setSide] = useState(false);
  useEffect(() => {
    if (!lively) return;
    const timer = setInterval(() => setSide((now) => !now), SWING_MS);
    return () => clearInterval(timer);
  }, [lively]);
  return lively && side;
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

/** Opens the one thing there is, or the list of all of them. */
export function openDrawn(
  entry: Drawn,
  list: (ids: string[]) => void,
  reel: (userId: string) => void,
): void {
  if (entry.more === 0) openHappening(entry.top, reel);
  else list(entry.things.map((thing) => thing.id));
}
