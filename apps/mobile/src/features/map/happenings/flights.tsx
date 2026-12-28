import type { common } from "@tokuly/api";
import { bumpFlight, type Flight, giftFlight, takeOff } from "@tokuly/core/happenings";
import { reactionForce, reactionLook } from "@tokuly/core/map";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useMe } from "#/features/session/store";
import { useHaptics, useLiveliness } from "#/features/settings/preferences";
import { StampImage } from "#/features/stamps/stamp-image";
import { realtime } from "#/lib/realtime";
import { useLocations } from "../locations-store";
import { FACE_POINTS, type MapView, projector } from "./geometry";
import { useReactions } from "./reactions";
import { useHappenings } from "./store";
import { useWatched } from "./watched";

/** How often those that wait for a position are looked at again. */
const LOOK_EVERY_MS = 500;
const LASTS_MS = 1_500;
const APART_MS = 60;
const FRAME_AT_MOST_MS = 50;
const ease = Easing.inOut(Easing.cubic);
const GLYPHS = {
  gift: ["🎁", "🪙", "✨", "🎁", "🪙", "✨", "💖", "🎁"],
  bump: ["🤝", "💥", "✨", "🤝", "💥", "✨"],
  ground: ["👣", "✨", "👣"],
  region: ["🎉", "🚩", "✨", "🗺️", "🎉", "⭐", "✨", "🚩"],
};

interface Point {
  x: number;
  y: number;
}
interface Launch {
  id: string;
  /** Whose pins it goes between: with one of them hidden it is gone. */
  people: readonly string[];
  glyphs: readonly string[];
  /** A stamp that was thrown: every third of what flies is its picture. */
  stamp?: common.StampRef;
  from: Point;
  to: Point;
}

/**
 * What goes from one person to another: a gift the viewer gave or got, a bump
 * of two friends (`takeOff` says when, and whether at all); and the viewer's
 * own steps onto new ground, at their own pin; and what friends throw at the
 * viewer (`useReactions`). Over the map for a moment, and
 * not at all while it is calm, still or out of sight: the notification of
 * each tells it in words.
 */
export function HappeningFlights({
  view,
  size,
  pinHeight,
}: {
  view: MapView;
  size: { width: number; height: number };
  pinHeight: number;
}) {
  const viewerId = useMe()?.user?.id ?? "";
  const calm = useHappenings((state) => state.calm);
  const still = useLiveliness() === 0;
  const watched = useWatched();
  const quiet = !watched || calm || still;
  const [launches, setLaunches] = useState<readonly Launch[]>([]);
  const vibrate = useHaptics();
  const there = useHappenings((state) => state.layer.people);
  const seen = launches.filter(({ people }) => people.every((id) => there[id]));

  // Whoever hides ends it for good: it does not start anew when they are seen again.
  const hidden = launches.filter((one) => !seen.includes(one));
  useEffect(() => {
    if (hidden.length > 0) setLaunches((all) => all.filter((one) => !hidden.includes(one)));
  });
  const placeOf = (id: string | null): Point => {
    const edge = { x: size.width / 2, y: -20 };
    const { own, friends } = useLocations.getState();
    const project = projector(view, size.width, size.height);
    if (id === viewerId) return own ? project(own) : { x: size.width / 2, y: size.height / 2 };
    const position = id ? friends[id]?.position : undefined;
    if (!position) return edge;
    const { x, y } = project(position);
    return { x, y: y - pinHeight + FACE_POINTS / 2 };
  };
  const launch = (
    id: string,
    glyphs: readonly string[],
    from: Point,
    to: Point,
    people: readonly string[] = [],
    stamp?: common.StampRef,
  ) => {
    setLaunches((all) => [...all, { id, glyphs, from, to, people, stamp }]);
  };
  const land = (id: string) => setLaunches((all) => all.filter((other) => other.id !== id));
  const latest = useRef({ placeOf, launch, vibrate });
  useLayoutEffect(() => {
    latest.current = { placeOf, launch, vibrate };
  });

  useEffect(() => {
    if (quiet) return;
    let waiting: Flight[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = () => {
      clearTimeout(timer);
      const { people } = useHappenings.getState().layer;
      const next = takeOff(waiting, { viewerId, now: Date.now(), people });
      waiting = next.waiting;
      for (const { flight, from, to } of next.off) {
        const { placeOf: place, launch: go, vibrate: shake } = latest.current;
        const ends = [from, to].filter((id): id is string => id !== null && id !== viewerId);
        go(flight.id, GLYPHS[flight.kind], place(from), place(to), ends);
        // Two who met: it goes both ways.
        if (flight.kind === "bump")
          go(`${flight.id}:back`, GLYPHS.bump, place(to), place(from), ends);
        shake("medium");
      }
      if (waiting.length > 0) timer = setTimeout(look, LOOK_EVERY_MS);
    };
    const wait = (flight: Flight | null) => {
      if (!flight || waiting.some(({ id }) => id === flight.id)) return;
      waiting.push(flight);
      look();
    };
    const off = realtime().onFrame(({ topic, body }) => {
      if (topic) return;
      if (body.case === "wallet" && body.value.event.case === "balanceChanged")
        wait(giftFlight(body.value.event.value.entry, viewerId, Date.now()));
      else if (body.case === "social" && body.value.event.case === "friendsBumped")
        wait(bumpFlight(body.value.event.value, Date.now()));
      else if (body.case === "geo" && body.value.event.case === "footprintProgress") {
        const { newCells, newRegion } = body.value.event.value;
        if (!useLocations.getState().own || (!newRegion && newCells.length === 0)) return;
        const at = latest.current.placeOf(viewerId);
        const glyphs = newRegion ? GLYPHS.region : GLYPHS.ground;
        const up = { x: at.x, y: at.y - (newRegion ? 130 : 60) };
        latest.current.launch(`ground:${Date.now()}`, glyphs, at, up);
      }
    });
    return () => {
      off();
      clearTimeout(timer);
      setLaunches([]);
    };
  }, [viewerId, quiet]);

  useReactions(viewerId, watched, (reaction) => {
    if (quiet) return;
    const { glyphs, stamp } = reactionLook(reaction);
    const count = 5 + reactionForce(reaction) * 4;
    const all = Array.from({ length: count }, (_, at) => glyphs[at % glyphs.length] as string);
    // Someone who is not on the map throws from its top edge.
    launch(reaction.id, all, placeOf(reaction.from?.id ?? null), placeOf(viewerId), [], stamp);
    vibrate("medium");
  });

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="absolute inset-0 overflow-hidden"
    >
      {seen.map((one) => (
        <InTheAir key={one.id} launch={one} onEnd={() => land(one.id)} />
      ))}
    </View>
  );
}

/**
 * All glyphs of one flight, on one clock. It counts the frames that are drawn,
 * each for so much at most: two pins that part keep a busy phone's screen
 * still for a moment, and by the wall's clock the flight would be over unseen.
 */
function InTheAir({
  launch: { glyphs, stamp, from, to },
  onEnd,
}: {
  launch: Launch;
  onEnd: () => void;
}) {
  const clock = useSharedValue(0);
  const whole = LASTS_MS + (glyphs.length - 1) * APART_MS;
  const end = useRef(onEnd);
  const [ended] = useState(() => () => end.current());
  useFrameCallback(({ timeSincePreviousFrame }) => {
    if (clock.value >= whole) return;
    clock.value += Math.min(timeSincePreviousFrame ?? 0, FRAME_AT_MOST_MS);
    if (clock.value >= whole) scheduleOnRN(ended);
  });
  return glyphs.map((glyph, index) => (
    <Particle
      key={index}
      glyph={glyph}
      stamp={index % 3 === 0 ? stamp : undefined}
      index={index}
      from={from}
      to={to}
      clock={clock}
    />
  ));
}

/** One glyph on its way: up in an arc, down onto its end, and gone. */
function Particle({
  glyph,
  stamp,
  index,
  from,
  to,
  clock,
}: {
  glyph: string;
  stamp?: common.StampRef;
  index: number;
  from: Point;
  to: Point;
  clock: SharedValue<number>;
}) {
  // Each takes its own way: apart in the middle, together at the end.
  const aside = ((index % 5) - 2) * 26;
  const middle = {
    x: (from.x + to.x) / 2 + aside,
    y: Math.min(from.y, to.y) - 60 - (index % 3) * 24,
  };
  const style = useAnimatedStyle(() => {
    const t = ease(Math.min(1, Math.max(0, (clock.value - index * APART_MS) / LASTS_MS)));
    const x = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * middle.x + t * t * to.x;
    const y = (1 - t) ** 2 * from.y + 2 * (1 - t) * t * middle.y + t * t * to.y;
    return {
      opacity: t === 0 ? 0 : Math.min(1, t * 8, (1 - t) * 6),
      transform: [
        { translateX: x - 24 },
        { translateY: y - 24 },
        { scale: 0.5 + 0.8 * Math.sin(Math.PI * Math.min(1, t * 1.1)) },
        { rotate: `${aside * t}deg` },
      ],
    };
  });
  return (
    <Animated.View className="absolute size-12 items-center justify-center" style={style}>
      {stamp ? (
        <StampImage stamp={stamp} size={48} />
      ) : (
        <Text allowFontScaling={false} className="text-4xl">
          {glyph}
        </Text>
      )}
    </Animated.View>
  );
}
