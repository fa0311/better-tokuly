import { useQueryClient } from "@tanstack/react-query";
import {
  bumpFlying,
  burstTop,
  type Confetti,
  confetti,
  effectShake,
  type Flying,
  fliesAsPicture,
  flightEdge,
  flightLanding,
  flightTop,
  giftFlying,
  type MapEffect,
  PIN,
  type Room,
  reactionFlying,
  type Shake,
  stepsFlying,
} from "@tokuly/core/map";
import { stampPicture } from "@tokuly/core/map/stamp-picture";
import { Image } from "expo-image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useToastEnd } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { useHaptics } from "#/features/settings/preferences";
import { storeClient } from "#/features/stamps/data";
import { mediaUrl } from "#/lib/config";
import { useMotion } from "./effects";
import { type MapView, projector } from "./happenings/geometry";
import { useHappenings } from "./happenings/store";
import { useWatched } from "./happenings/watched";
import { useHeard } from "./heard";
import { useLocations } from "./locations-store";

/** What one frame moves the clock on by, at most. */
const FRAME_AT_MOST_MS = 50;
/** Resolves once the phone has it, so that it is never seen as an empty place. */
async function loadPicture(url: string): Promise<string> {
  const from = mediaUrl(url) ?? url;
  if (!(await Image.prefetch(from))) throw new Error("the picture did not load");
  return from;
}

/** How long what is in the air takes to make way for a toast: as long as one takes to come. */
const MAKES_WAY_MS = 250;

const flies = Easing.inOut(Easing.cubic);
const bursts = Easing.bezierFn(0.22, 1, 0.36, 1);

interface Point {
  x: number;
  y: number;
}
/** An end of a flight. */
interface End extends Point {
  /** Nobody's pin: it is wherever there is room under the toasts. */
  free?: true;
}
type InTheAir = {
  id: number;
  /** Whose pins it goes between: with one of them hidden it is gone. */
  people: readonly string[];
} & (
  | { kind: "flying"; what: Flying; from: End; to: End; picture?: string }
  | { kind: "confetti"; what: Confetti; at: Point }
);
type Thrown<Kind> = Kind extends unknown ? Omit<Kind, "id" | "people"> : never;

/**
 * Plays what happens between friends over the map for a moment (`MapEffect`): what is thrown flies
 * between the pins, a knock and a buzz shake the map, an arrival bursts out in confetti. All of it
 * is said in words by `useHeard`, also where nothing moves.
 */
export function EffectsLayer({
  view,
  size,
  foot,
  pinHeight,
  onShake,
}: {
  view: MapView;
  size: { width: number; height: number };
  /** How much of the map the bars at its foot cover. */
  foot: number;
  pinHeight: number;
  /** Shakes the whole map; `undefined`: it stands still at once. */
  onShake(shake: Shake | undefined): void;
}) {
  const queryClient = useQueryClient();
  const viewerId = useMe()?.user?.id ?? "";
  const watched = useWatched();
  const motion = useMotion();
  const vibrate = useHaptics();
  const [air, setAir] = useState<readonly InTheAir[]>([]);
  const nextId = useRef(0);
  const there = useHappenings((state) => state.layer.people);
  const seen = air.filter(({ people }) => people.every((id) => there[id]));

  // Whoever hides ends it for good: it does not start anew when they are seen again.
  const hidden = air.filter((one) => !seen.includes(one));
  useEffect(() => {
    if (hidden.length > 0) setAir((all) => all.filter((one) => !hidden.includes(one)));
  });

  // Calm, still or out of sight: what is in the air is gone at once.
  const still = !watched || motion === 0;
  const stand = useRef(onShake);
  useLayoutEffect(() => {
    stand.current = onShake;
  });
  useEffect(() => {
    if (!still) return;
    setAir([]);
    stand.current(undefined);
  }, [still]);

  const project = projector(view, size.width, size.height);
  const middle = { x: size.width / 2, y: size.height / 2 };
  const clear = useToastEnd();
  /**
   * The face of a person's pin. Someone who is not on the map throws from its top, under the toasts, and is
   * thrown at there; oneself in the middle, or under the toasts where they reach further.
   */
  const faceOf = (id: string | null | undefined, what?: Flying): End => {
    const { own, friends } = useLocations.getState();
    const position = id === viewerId ? own : id ? friends[id]?.position : undefined;
    if (!position) {
      const edge = what ? flightEdge(what, clear) : 0;
      const y = id === viewerId || !what ? Math.max(middle.y, edge) : edge;
      return { x: middle.x, y, free: true };
    }
    const { x, y } = project(position);
    // One's own pin has no name under its face.
    return { x, y: y - (id === viewerId ? PIN.points : pinHeight) + PIN.points / 2 };
  };
  const launch = (one: Thrown<InTheAir>, people: readonly string[] = []) => {
    const id = nextId.current++;
    setAir((all) => [...all, { ...one, id, people }]);
    return id;
  };
  /** The picture joins what is on its way. */
  const withPicture = (id: number, picture: string) =>
    setAir((all) => all.map((one) => (one.id === id ? { ...one, picture } : one)));
  const fly = (what: Flying | undefined, from: End, to: End, people?: readonly string[]) =>
    what && launch({ kind: "flying", what, from, to }, people);
  const burst = (at: Point) => {
    const what = confetti(motion);
    if (what) launch({ kind: "confetti", what, at });
  };

  useHeard(viewerId, watched, (effect: MapEffect) => {
    const shake = effectShake(effect, motion);
    if (shake) onShake(shake);
    switch (effect.kind) {
      case "reaction": {
        const { reaction, direction } = effect;
        const what = reactionFlying(reaction, motion);
        if (!what) break;
        const [from, to] =
          direction === "outgoing" ? [viewerId, reaction.toUserId] : [reaction.from?.id, viewerId];
        const id = launch({ kind: "flying", what, from: faceOf(from, what), to: faceOf(to, what) });
        if (direction === "incoming") vibrate("medium");
        void stampPicture(queryClient, storeClient, reaction, loadPicture).then(
          (picture) => picture && withPicture(id, picture),
        );
        break;
      }
      case "bump":
        burst(faceOf(viewerId));
        break;
      case "flight": {
        const people = [effect.from, effect.to].filter(
          (id): id is string => id !== null && id !== viewerId,
        );
        const what = (effect.what === "gift" ? giftFlying : bumpFlying)(motion);
        if (!what) break;
        const [from, to] = [faceOf(effect.from, what), faceOf(effect.to, what)];
        fly(what, from, to, people);
        // Two who met: it goes both ways.
        if (effect.what === "bump") fly(what, to, from, people);
        vibrate("medium");
        break;
      }
      case "newGround": {
        if (!useLocations.getState().own) break;
        const at = faceOf(viewerId);
        if (effect.region) burst(at);
        else fly(stepsFlying(motion), { x: at.x, y: at.y + PIN.points / 2 }, at);
        break;
      }
      case "celebrate":
        burst(effect.at ? project(effect.at) : middle);
        break;
    }
  });

  const land = (id: number) => setAir((all) => all.filter((other) => other.id !== id));
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="absolute inset-0 overflow-hidden"
    >
      {seen.map((one) =>
        one.kind === "flying" ? (
          <Flight
            key={one.id}
            {...one}
            clear={clear}
            floor={size.height - foot}
            onEnd={() => land(one.id)}
          />
        ) : (
          <Burst key={one.id} {...one} clear={clear} onEnd={() => land(one.id)} />
        ),
      )}
    </View>
  );
}

/**
 * One clock for all that is in the air together. It counts the frames that are drawn, each for so
 * much at most: two pins that part keep a busy phone's screen still for a moment, and by the wall's
 * clock the flight would be over unseen.
 */
function useClock(whole: number, onEnd: () => void): SharedValue<number> {
  const clock = useSharedValue(0);
  const end = useRef(onEnd);
  const [ended] = useState(() => () => end.current());
  useFrameCallback(({ timeSincePreviousFrame }) => {
    if (clock.value >= whole) return;
    clock.value += Math.min(timeSincePreviousFrame ?? 0, FRAME_AT_MOST_MS);
    if (clock.value >= whole) scheduleOnRN(ended);
  });
  return clock;
}

/** Down to where toasts have reached. One that goes gives no room back: what is in the air does not turn round for it. */
function useReached(clear: number): number {
  const [reached, setReached] = useState(clear);
  if (clear > reached) setReached(clear);
  return reached;
}

function Flight({
  what,
  from,
  to,
  clear,
  floor,
  picture,
  onEnd,
}: {
  what: Flying;
  from: End;
  to: End;
  /** Down to where the toasts reach now: what comes while it is in the air it makes way for. */
  clear: number;
  /** From where the bars at the foot cover the map. */
  floor: number;
  picture?: string;
  onEnd: () => void;
}) {
  const reached = useReached(clear);
  const edge = flightEdge(what, reached);
  const under = (end: End): Point => (end.free ? { x: end.x, y: Math.max(end.y, edge) } : end);
  const clock = useClock(what.lastsMs + (what.glyphs.length - 1) * what.everyMs, onEnd);
  return what.glyphs.map((glyph, index) => (
    <Particle
      key={index}
      what={what}
      glyph={glyph}
      picture={fliesAsPicture(index) ? picture : undefined}
      {...{ index, clock }}
      from={under(from)}
      to={under(to)}
      room={{ top: reached, bottom: floor }}
    />
  ));
}

/** One glyph on its way: up in an arc, down onto its end, and gone. */
function Particle({
  what,
  glyph,
  picture,
  index,
  from,
  to,
  room,
  clock,
}: {
  what: Flying;
  glyph: string;
  picture?: string;
  index: number;
  from: Point;
  to: Point;
  /** From the toasts to the bars: it flies and lands in between. */
  room: Room;
  clock: SharedValue<number>;
}) {
  const { apart, size, pictureSize, everyMs, lastsMs } = what;
  const box = picture ? pictureSize : size * 1.5;
  // Each takes its own way: apart in the middle, close together at the end.
  const aside = (index % 5) / 4 - 0.5;
  const middle = {
    x: (from.x + to.x) / 2 + aside * apart,
    y: flightTop(what, from, to, ((index % 3) / 2) * apart * (2 / 3), room.top),
  };
  const end = {
    x: to.x + (aside * apart) / 3,
    y: flightLanding(what, to, (index % 4) / 3 - 0.5, room),
  };
  const heights = useDerivedValue(
    () => withTiming([from.y, middle.y, end.y], { duration: MAKES_WAY_MS }),
    [from.y, middle.y, end.y],
  );
  const style = useAnimatedStyle(() => {
    const [start = from.y, top = middle.y, landing = end.y] = heights.value;
    const t = flies(Math.min(1, Math.max(0, (clock.value - index * everyMs) / lastsMs)));
    const x = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * middle.x + t * t * end.x;
    const y = (1 - t) ** 2 * start + 2 * (1 - t) * t * top + t * t * landing;
    return {
      opacity: t === 0 ? 0 : Math.min(1, t * 8, (1 - t) * 6),
      transform: [
        { translateX: x - box / 2 },
        { translateY: y - box / 2 },
        { scale: 0.5 + 0.8 * Math.sin(Math.PI * Math.min(1, t * 1.1)) },
        { rotate: `${aside * 80 * t}deg` },
      ],
    };
  });
  return (
    <Animated.View
      testID="flying"
      className="absolute items-center justify-center"
      style={[{ width: box, height: box }, style]}
    >
      {picture ? (
        <Image source={picture} contentFit="contain" style={{ width: box, height: box }} />
      ) : (
        <Glyph size={size}>{glyph}</Glyph>
      )}
    </Animated.View>
  );
}

function Burst({
  what,
  at,
  clear,
  onEnd,
}: {
  what: Confetti;
  at: Point;
  /** Down to where the toasts reach now: what comes while it is in the air it makes way for. */
  clear: number;
  onEnd: () => void;
}) {
  const reached = useReached(clear);
  const clock = useClock(what.lastsMs, onEnd);
  return what.glyphs.map((glyph, index) => (
    <Shard key={index} {...{ what, glyph, at, clock }} clear={reached} />
  ));
}

/** One piece of confetti: out from the middle, then down, and gone. */
function Shard({
  what,
  glyph,
  at,
  clear,
  clock,
}: {
  what: Confetti;
  glyph: string;
  at: Point;
  /** Down to where the toasts reach: it stays under it. */
  clear: number;
  clock: SharedValue<number>;
}) {
  const { size, reach, lastsMs } = what;
  const [way] = useState(() => {
    const angle = Math.random() * 2 * Math.PI;
    const far = reach[0] + Math.random() * (reach[1] - reach[0]);
    return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, spin: Math.random() * 720 };
  });
  const box = size * 1.5;
  const top = burstTop(what, at, way.y, clear);
  const height = useDerivedValue(() => withTiming(top, { duration: MAKES_WAY_MS }), [top]);
  const style = useAnimatedStyle(() => {
    const t = bursts(Math.min(1, clock.value / lastsMs));
    const out = Math.min(1, t / 0.6);
    const falling = Math.max(0, (t - 0.6) / 0.4);
    return {
      opacity: 1 - falling,
      transform: [
        { translateX: at.x - box / 2 + way.x * (out + 0.1 * falling) },
        { translateY: at.y - box / 2 + (height.value - at.y) * out + 100 * falling },
        { scale: 0.3 + 0.9 * out - 0.4 * falling },
        { rotate: `${way.spin * t}deg` },
      ],
    };
  });
  return (
    <Animated.View
      className="absolute items-center justify-center"
      style={[{ width: box, height: box }, style]}
    >
      <Glyph size={size}>{glyph}</Glyph>
    </Animated.View>
  );
}

const Glyph = ({ size, children }: { size: number; children: string }) => (
  <Text allowFontScaling={false} style={{ fontSize: size, lineHeight: size * 1.3 }}>
    {children}
  </Text>
);
