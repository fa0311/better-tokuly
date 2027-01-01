import type { common } from "@tokuly/api";
import {
  BADGE_POINTS,
  BUBBLE_POINTS,
  badgeLook,
  type Drawn,
  type Happening,
} from "@tokuly/core/happenings";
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
import { useNameOf } from "#/components/identity";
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

/** What stands for a thing on the map: a bubble with its picture, a stack of several people's, or a small badge. */
export function Sticker({ entry }: { entry: Drawn }) {
  const { colors } = useTheme();
  if (entry.form === "badge")
    return (
      <Drawing size={BADGE_POINTS}>
        <Badge entry={entry} colors={colors} />
        {entry.unseen && <NewMark x={2} colors={colors} />}
      </Drawing>
    );
  return (
    <Drawing size={BUBBLE_POINTS}>
      {entry.form === "stack" ? (
        <Stack entry={entry} colors={colors} />
      ) : (
        <Bubble entry={entry} colors={colors} />
      )}
      {entry.unseen && <NewMark x={BUBBLE_POINTS - 2} colors={colors} />}
    </Drawing>
  );
}

/** New to the viewer: a dot on the corner no other mark has, which on a badge is another one. */
function NewMark({ x, colors }: { x: number; colors: Colors }) {
  return (
    <Circle cx={x} cy={2} r={6} fill={colors.danger} stroke={colors.surface} strokeWidth={2.5} />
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

function Bubble({
  entry: {
    top,
    more,
    faces: [face],
  },
  colors,
}: {
  entry: Drawn;
  colors: Colors;
}) {
  const picture = mediaUrl(top.picture);
  const size = BUBBLE_POINTS;
  const live = top.kind === "live";
  const inset = live ? 4 : 3.5;
  const inner = size - inset * 2;
  return (
    <>
      <Defs>
        <ClipPath id="inner">
          <Rect x={inset} y={inset} width={inner} height={inner} rx={13} />
        </ClipPath>
      </Defs>
      <Box fill={live ? colors.danger : colors.surface} colors={colors} />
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
      <Glyph emoji={badgeLook(top).glyph} x={size / 2} y={size / 2} px={27} />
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
          color={INK_ON_BRIGHT}
          ink={colors.ink}
        />
      )}
      {top.kind === "plan" && <Until plan={top} colors={colors} />}
      {face && <Face id="face" user={face} colors={colors} x={1} y={size - 1} />}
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

const BOX = ((size: number) =>
  `M17 0H${size - 17}Q${size} 0 ${size} 17V${size - 17}Q${size} ${size} ${size - 17} ${size}H${size / 2 + 7}L${size / 2} ${size + 8}L${size / 2 - 7} ${size}H17Q0 ${size} 0 ${size - 17}V17Q0 0 17 0Z`)(
  BUBBLE_POINTS,
);

/** The house's sticker: a fill, an ink outline, a hard shadow, and a tail to what it is about. */
function Box({ fill, colors }: { fill: string; colors: Colors }) {
  return (
    <>
      <Path
        d={BOX}
        y={3}
        fill={colors.shadow}
        stroke={colors.shadow}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Path d={BOX} fill={colors.ink} stroke={colors.ink} strokeWidth={5} strokeLinejoin="round" />
      <Path d={BOX} fill={fill} />
    </>
  );
}

/**
 * What several people did at one spot: their faces on a card with another one below it, what the
 * most urgent is, and how many things there are.
 */
function Stack({ entry: { top, things, faces }, colors }: { entry: Drawn; colors: Colors }) {
  const size = BUBBLE_POINTS;
  const live = top.kind === "live";
  // Two side by side, a third below them.
  const many = faces.length > 2;
  const spots = [
    [15.5, many ? 18 : 26],
    [36.5, many ? 18 : 26],
    [26, 37],
  ] as const;
  return (
    <>
      <Rect
        x={1}
        y={-2}
        width={size}
        height={size - 2}
        rx={17}
        rotation={9}
        originX={size / 2}
        originY={size / 2}
        fill={colors.sun}
        stroke={colors.ink}
        strokeWidth={2.5}
      />
      <Box fill={live ? colors.danger : colors.surface} colors={colors} />
      {faces.map((user, index) => {
        const [x, y] = spots[index] as (typeof spots)[number];
        return (
          <Face
            key={user.id}
            id={`face${index}`}
            user={user}
            colors={colors}
            x={x}
            y={y}
            size={many ? 20 : 22}
          />
        );
      })}
      {live ? (
        <Chip
          x={size / 2}
          y={-2}
          text="LIVE"
          fill={colors.danger}
          color={INK_ON_BRIGHT}
          ink={colors.ink}
        />
      ) : top.kind === "plan" ? (
        <Until plan={top} colors={colors} />
      ) : (
        <Glyph emoji={top.emoji} x={4} y={3} px={15} />
      )}
      <Chip
        x={size - 1}
        y={size - 2}
        text={String(things.length)}
        fill={colors.brand}
        color={colors["on-brand"]}
        ink={colors.ink}
      />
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

function Badge({ entry: { top, more, host }, colors }: { entry: Drawn; colors: Colors }) {
  const middle = BADGE_POINTS / 2;
  const { tone, shape, glyph, picture: url } = badgeLook(top);
  const picture = mediaUrl(url);
  const box = (around: number, y = 0) => ({
    x: -around,
    y: y - around,
    width: BADGE_POINTS + around * 2,
    height: BADGE_POINTS + around * 2,
    rx: (shape === "round" ? middle : 8) + around,
  });
  return (
    <>
      <Rect {...box(2, 2)} fill={colors.shadow} />
      <Rect {...box(2)} fill={colors.ink} />
      <Rect {...box(0)} fill={colors[tone]} />
      <Glyph emoji={glyph} x={middle} y={middle} px={15} />
      {picture && (
        <>
          <Defs>
            <ClipPath id="picture">
              <Rect {...box(-2)} />
            </ClipPath>
          </Defs>
          {/* The colour stays as its frame. */}
          <Image
            href={picture}
            x={2}
            y={2}
            width={BADGE_POINTS - 4}
            height={BADGE_POINTS - 4}
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#picture)"
          />
          <Glyph emoji={glyph} x={BADGE_POINTS - 3} y={BADGE_POINTS - 3} px={12} />
        </>
      )}
      {/* No pin says whose it is at a place. */}
      {host === "place" && top.user && (
        <Face id="face" user={top.user} colors={colors} x={1} y={BADGE_POINTS - 1} size={16} />
      )}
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

/** Whose it is, where no pin below says so. `id` names it within its drawing. */
function Face({
  id,
  user,
  colors,
  x,
  y,
  size = 22,
}: {
  id: string;
  user: common.UserSummary;
  colors: Colors;
  x: number;
  y: number;
  size?: number;
}) {
  const nameOf = useNameOf();
  const picture = pictureUrl(user.avatar, size);
  const left = x - size / 2;
  const top = y - size / 2;
  const box = { x: left, y: top, width: size, height: size, rx: 7 };
  return (
    <>
      <Defs>
        <ClipPath id={id}>
          <Rect {...box} />
        </ClipPath>
      </Defs>
      <Rect {...box} fill={tint(user.id, colors)} stroke={colors.ink} strokeWidth={3} />
      <Text
        x={x}
        y={y + size * 0.2}
        fontSize={Math.min(12, size * 0.6)}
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
          width={size}
          height={size}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${id})`}
        />
      )}
    </>
  );
}

const TINTS = ["lime", "pink", "sky", "sun", "coral", "mint"] as const;

export function tint(id: string, colors: Colors): string {
  return colors[TINTS[faceTint(id, TINTS.length)] ?? "lime"];
}
