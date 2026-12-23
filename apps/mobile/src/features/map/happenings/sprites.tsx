import type { common } from "@tokuly/api";
import { BADGE_POINTS, BUBBLE_POINTS, type Drawn } from "@tokuly/core/happenings";
import { faceTint } from "@tokuly/core/identity";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PixelRatio, Platform, View } from "react-native";
// Everything here is drawn into a picture: `Text` and `Image` are the drawing's own.
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Image,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text,
} from "react-native-svg";
import { create } from "zustand";
import { nameOf } from "#/components/identity";
import { mediaUrl } from "#/lib/config";
import { pictureUrl } from "#/lib/picture";
import { type Colors, INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import type { Placed } from "./geometry";

/** Room around a shape for its outline, shadow, tail and chips. */
const EDGE = 16;
/** So many drawings are open at once: the rest of a full map follows as these are done. */
const AT_ONCE = 8;
const DENSITY = Math.min(3, PixelRatio.get());

/** A picture of the engine's: its name in the style and its bytes. */
export interface Sprite {
  name: string;
  uri: string;
  scale: number;
}

/**
 * What a bubble or badge looks like. Things that look the same share one
 * picture: a full map then needs a dozen, not one for each friend.
 */
export function lookOf({ form, top, more, host }: Drawn): string {
  if (form === "badge") return `badge|${top.kind}|${top.emoji}|${more > 0}`;
  const inside = top.picture ?? tintIndex(top.id);
  const whose = host === "place" ? `${top.user?.id}|${top.user?.avatar?.url}` : "";
  return `bubble|${top.kind}|${top.emoji}|${inside}|${more}|${whose}`;
}

export type Ring = "live" | "story";
export const ringLook = (ring: Ring) => `ring|${ring}`;
const RINGS: readonly Ring[] = ["live", "story"];

/** Something to draw once: how large it is, how many pictures are in it, and what it looks like. */
interface Subject {
  size: number;
  pictures: number;
  draw(colors: Colors, onPicture: () => void): React.ReactNode;
}

function subjectOf(entry: Drawn): Subject {
  const { form, host, top } = entry;
  if (form === "badge")
    return {
      size: BADGE_POINTS + EDGE * 2,
      pictures: 0,
      draw: (colors) => <Badge entry={entry} colors={colors} />,
    };
  const picture = mediaUrl(top.picture);
  const face = host === "place" ? pictureUrl(top.user?.avatar, FACE) : undefined;
  return {
    size: BUBBLE_POINTS + EDGE * 2,
    pictures: (picture ? 1 : 0) + (face ? 1 : 0),
    draw: (colors, onPicture) => (
      <Bubble entry={entry} colors={colors} picture={picture} face={face} onPicture={onPicture} />
    ),
  };
}

const ringSubject = (ring: Ring): Subject => ({
  size: RING_POINTS + EDGE * 2,
  pictures: 0,
  draw: (colors) => <RingAround ring={ring} colors={colors} />,
});

/** What the layer draws now: whose pictures it needs, and which of it bursts out. */
export const useDrawnNow = create<{ things: readonly Placed[] }>(() => ({ things: [] }));

/** The pictures there are, by look (in the theme they were drawn in). */
export const useSprites = create<Readonly<Record<string, Sprite & { done: boolean }>>>(() => ({}));

/** Pictures finished together reach the map together: each time, it lays its symbols out again. */
const TOGETHER_MS = 120;
let finished: Record<string, Sprite & { done: boolean }> = {};
let handing: ReturnType<typeof setTimeout> | undefined;

function handIn(look: string, sprite: Sprite & { done: boolean }): void {
  finished[look] = sprite;
  handing ??= setTimeout(() => {
    handing = undefined;
    const all = finished;
    finished = {};
    useSprites.setState(all);
  }, TOGETHER_MS);
}

function forgetSprites(): void {
  clearTimeout(handing);
  handing = undefined;
  finished = {};
  useSprites.setState({}, true);
}

/** The look's picture in the current theme, once it is drawn. */
export function useSpriteOf(): (look: string) => Sprite | undefined {
  const sprites = useSprites();
  const paint = usePaint();
  return (look) => sprites[paint + look];
}

function usePaint(): string {
  const { colors, dark } = useTheme();
  return `${dark ? "dark" : "light"} ${colors.brand}|`;
}

/**
 * Draws the layer's stickers as pictures for the map engine. They are
 * drawings of `react-native-svg` that nobody sees, each there until its
 * picture is taken. What is no longer wanted is forgotten, so nothing of a
 * person outlives their part of the layer.
 */
export function SpriteStudio() {
  const things = useDrawnNow((state) => state.things);
  const { colors } = useTheme();
  const paint = usePaint();
  const sprites = useSprites();
  const subjects = new Map<string, Subject>([
    ...RINGS.map((ring) => [paint + ringLook(ring), ringSubject(ring)] as const),
    ...things.map(({ entry }) => [paint + lookOf(entry), subjectOf(entry)] as const),
  ]);
  const looks = [...subjects.keys()].join("\n");
  useEffect(() => {
    const kept = new Set(looks.split("\n"));
    const all = Object.entries(useSprites.getState());
    const rest = all.filter(([look]) => kept.has(look));
    if (rest.length < all.length) useSprites.setState(Object.fromEntries(rest), true);
  }, [looks]);
  useEffect(() => forgetSprites, []);

  // What has no picture at all goes first: one that waits for a photo that never comes holds up nobody.
  const undone = [...subjects].filter(([look]) => !sprites[look]?.done);
  const open = [
    ...undone.filter(([look]) => !sprites[look]),
    ...undone.filter(([look]) => sprites[look]),
  ].slice(0, AT_ONCE);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", left: -1000, top: 0 }}
    >
      {open.map(([look, subject]) => (
        <Drawing
          key={look}
          subject={subject}
          colors={colors}
          onPicture={(uri, version, done) =>
            handIn(look, { name: `${look}#${version}`, uri, scale: DENSITY, done })
          }
        />
      ))}
    </View>
  );
}

type Exported = { toDataURL(callback: (base64: string) => void, options?: object): void };

/** One sticker, taken as a picture at once and again when each picture in it has come. */
function Drawing({
  subject: { size, pictures, draw },
  colors,
  onPicture,
}: {
  subject: Subject;
  colors: Colors;
  onPicture(uri: string, version: number, done: boolean): void;
}) {
  const svg = useRef<Svg>(null);
  const [loaded, setLoaded] = useState(0);
  const latest = useRef(onPicture);
  useLayoutEffect(() => {
    latest.current = onPicture;
  });
  useEffect(() => {
    let gone = false;
    // A picture that has come is in the drawing with the next frame.
    const frame = requestAnimationFrame(() => {
      const side = Math.round(size * (Platform.OS === "ios" ? 1 : DENSITY));
      (svg.current as unknown as Exported | null)?.toDataURL(
        (base64) => {
          if (gone) return;
          const bytes = base64.replace(/\s/g, "");
          latest.current(`data:image/png;base64,${bytes}`, loaded, loaded >= pictures);
        },
        { width: side, height: side },
      );
    });
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
    };
  }, [loaded, pictures, size]);
  return (
    <Svg ref={svg} width={size} height={size} viewBox={`${-EDGE} ${-EDGE} ${size} ${size}`}>
      {draw(colors, () => setLoaded((count) => count + 1))}
    </Svg>
  );
}

const RING_POINTS = 54;

/** Around a face: red while they broadcast, the house's colours for a story. */
function RingAround({ ring, colors }: { ring: Ring; colors: Colors }) {
  const size = RING_POINTS;
  return (
    <>
      <Defs>
        <LinearGradient id="house" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors.brand} />
          <Stop offset="0.5" stopColor={colors.pink} />
          <Stop offset="1" stopColor={colors.sun} />
        </LinearGradient>
      </Defs>
      <Rect
        width={size}
        height={size}
        rx={17}
        fill="none"
        stroke={ring === "live" ? colors.danger : "url(#house)"}
        strokeWidth={5}
      />
    </>
  );
}

function Bubble({
  entry: { top, more, host },
  colors,
  picture,
  face,
  onPicture,
}: {
  entry: Drawn;
  colors: Colors;
  picture?: string;
  face?: string;
  onPicture(): void;
}) {
  const size = BUBBLE_POINTS;
  const live = top.kind === "live";
  const inset = live ? 4 : 3.5;
  const inner = size - inset * 2;
  const box = `M17 0H${size - 17}Q${size} 0 ${size} 17V${size - 17}Q${size} ${size} ${size - 17} ${size}H${size / 2 + 7}L${size / 2} ${size + 8}L${size / 2 - 7} ${size}H17Q0 ${size} 0 ${size - 17}V17Q0 0 17 0Z`;
  return (
    <>
      <Defs>
        <ClipPath id="inner">
          <Rect x={inset} y={inset} width={inner} height={inner} rx={13} />
        </ClipPath>
      </Defs>
      <Path
        d={box}
        y={3}
        fill={colors.shadow}
        stroke={colors.shadow}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Path d={box} fill={colors.ink} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
      <Path d={box} fill={live ? colors.danger : colors.surface} />
      {!live && (
        <Rect
          x={inset}
          y={inset}
          width={inner}
          height={inner}
          rx={13}
          fill={tint(top.id, colors)}
        />
      )}
      <Glyph emoji={top.emoji} x={size / 2} y={size / 2} px={27} />
      {picture && (
        <Image
          href={picture}
          x={inset}
          y={inset}
          width={inner}
          height={inner}
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#inner)"
          onLoad={onPicture}
        />
      )}
      {/* What it is: a picture alone could be anything. */}
      {picture && !live && top.kind !== "story" && <Glyph emoji={top.emoji} x={4} y={4} px={15} />}
      {live && (
        <Chip
          x={size / 2}
          y={-2}
          text="LIVE"
          fill={colors.danger}
          color="#ffffff"
          ink={colors.ink}
        />
      )}
      {host === "place" && (
        <Face user={top.user} picture={face} colors={colors} y={size - 1} onPicture={onPicture} />
      )}
      {more > 0 && (
        <Chip
          x={size - 1}
          y={size - 2}
          text={`+${more}`}
          fill={colors.brand}
          color={colors["on-brand"]}
          ink={colors.ink}
        />
      )}
    </>
  );
}

function Badge({ entry: { top, more }, colors }: { entry: Drawn; colors: Colors }) {
  const middle = BADGE_POINTS / 2;
  const fill =
    { live: colors.danger, together: colors.mint, plan: colors.lime }[top.kind as string] ??
    colors.surface;
  return (
    <>
      <Circle cx={middle} cy={middle + 2} r={middle + 2} fill={colors.shadow} />
      <Circle cx={middle} cy={middle} r={middle + 2} fill={colors.ink} />
      <Circle cx={middle} cy={middle} r={middle} fill={fill} />
      <Glyph emoji={top.kind === "live" ? "📡" : top.emoji} x={middle} y={middle} px={15} />
      {more > 0 && (
        <Circle
          cx={BADGE_POINTS - 3}
          cy={3}
          r={5}
          fill={colors.brand}
          stroke={colors.ink}
          strokeWidth={1.5}
        />
      )}
    </>
  );
}

function Glyph({ emoji, x, y, px }: { emoji: string; x: number; y: number; px: number }) {
  return (
    <Text x={x} y={y + px * 0.36} fontSize={px} textAnchor="middle" fill={INK_ON_BRIGHT}>
      {emoji}
    </Text>
  );
}

function Chip({
  x,
  y,
  text,
  fill,
  color,
  ink,
}: {
  x: number;
  y: number;
  text: string;
  fill: string;
  color: string;
  ink: string;
}) {
  const width = Math.max(18, text.length * 7 + 9);
  return (
    <G>
      <Rect
        x={x - width / 2}
        y={y - 8}
        width={width}
        height={16}
        rx={8}
        fill={fill}
        stroke={ink}
        strokeWidth={2}
      />
      <Text x={x} y={y + 3.8} fontSize={10.5} fontWeight="900" textAnchor="middle" fill={color}>
        {text}
      </Text>
    </G>
  );
}

const FACE = 22;

/** Whose it is, at the corner of a bubble that stands at a place instead of at their pin. */
function Face({
  user,
  picture,
  colors,
  y,
  onPicture,
}: {
  user: common.UserSummary | undefined;
  picture?: string;
  colors: Colors;
  y: number;
  onPicture(): void;
}) {
  const left = 1 - FACE / 2;
  const top = y - FACE / 2;
  const box = { x: left, y: top, width: FACE, height: FACE, rx: 7 };
  return (
    <>
      <Defs>
        <ClipPath id="face">
          <Rect {...box} />
        </ClipPath>
      </Defs>
      <Rect {...box} fill={tint(user?.id ?? "", colors)} stroke={colors.ink} strokeWidth={3} />
      <Text
        x={1}
        y={y + 4.5}
        fontSize={12}
        fontWeight="900"
        textAnchor="middle"
        fill={INK_ON_BRIGHT}
      >
        {Array.from(nameOf({ user }) || "?")[0]?.toUpperCase()}
      </Text>
      {picture && (
        <Image
          href={picture}
          x={left}
          y={top}
          width={FACE}
          height={FACE}
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#face)"
          onLoad={onPicture}
        />
      )}
    </>
  );
}

const TINTS = ["lime", "pink", "sky", "sun", "coral", "mint"] as const;
const tintIndex = (id: string) => faceTint(id, TINTS.length);

export function tint(id: string, colors: Colors): string {
  return colors[TINTS[tintIndex(id)] ?? "lime"];
}
