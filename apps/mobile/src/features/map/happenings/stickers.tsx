import type { common } from "@tokuly/api";
import { BADGE_POINTS, BUBBLE_POINTS, type Drawn, type Happening } from "@tokuly/core/happenings";
import { faceTint } from "@tokuly/core/identity";
import type { ReactNode } from "react";
// Everything here is a drawing: `Text` and `Image` are the drawing's own.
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
import { nameOf } from "#/components/identity";
import { mediaUrl } from "#/lib/config";
import { pictureUrl } from "#/lib/picture";
import { type Colors, INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useUntil } from "./until";

/** Room around a shape for its outline, shadow, tail, chips and swing: a marker shows nothing outside its box. */
export const EDGE = 18;

/** A drawing of `size` points with its {@link EDGE} around it. */
function Drawing({ size, children }: { size: number; children: ReactNode }) {
  const box = size + EDGE * 2;
  return (
    <Svg width={box} height={box} viewBox={`${-EDGE} ${-EDGE} ${box} ${box}`} pointerEvents="none">
      {children}
    </Svg>
  );
}

/** What stands for a thing on the map: a bubble with its picture, or a small badge. */
export function Sticker({ entry }: { entry: Drawn }) {
  const { colors } = useTheme();
  if (entry.form === "badge")
    return (
      <Drawing size={BADGE_POINTS}>
        <Badge entry={entry} colors={colors} />
      </Drawing>
    );
  return (
    <Drawing size={BUBBLE_POINTS}>
      <Bubble entry={entry} colors={colors} />
    </Drawing>
  );
}

export const RING_POINTS = 54;

/** Around a face: red while they broadcast, the house's colours for a story. */
export function Ring({ ring }: { ring: "live" | "story" }) {
  const { colors } = useTheme();
  const size = RING_POINTS;
  return (
    <Drawing size={size}>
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
    </Drawing>
  );
}

function Bubble({ entry: { top, more, host }, colors }: { entry: Drawn; colors: Colors }) {
  const picture = mediaUrl(top.picture);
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
      {top.kind === "plan" && <Until plan={top} colors={colors} />}
      {host === "place" && top.user && <Face user={top.user} colors={colors} y={size - 1} />}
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

/** A plan's flag tells how long until it begins. */
function Until({ plan, colors }: { plan: Happening; colors: Colors }) {
  const until = useUntil()(plan);
  return (
    until && (
      <Chip
        x={BUBBLE_POINTS / 2}
        y={-2}
        text={until}
        fill={colors.lime}
        color={INK_ON_BRIGHT}
        ink={colors.ink}
      />
    )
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
  // Kana and kanji are as wide as they are high.
  const width = Math.max(
    18,
    Array.from(text).reduce((sum, letter) => sum + (letter > "\u2e80" ? 10.5 : 7), 9),
  );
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
  colors,
  y,
}: {
  user: common.UserSummary | undefined;
  colors: Colors;
  y: number;
}) {
  const picture = pictureUrl(user?.avatar, FACE);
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
        />
      )}
    </>
  );
}

const TINTS = ["lime", "pink", "sky", "sun", "coral", "mint"] as const;

export function tint(id: string, colors: Colors): string {
  return colors[TINTS[faceTint(id, TINTS.length)] ?? "lime"];
}
