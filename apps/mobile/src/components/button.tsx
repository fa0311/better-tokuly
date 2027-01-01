import type { WordColor } from "@tokuly/core/tokens";
import type { ReactNode } from "react";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { keptWhole } from "#/lib/phrases";
import { explain } from "#/lib/say";
import { type ColorName, INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";

/** The web's button variants: what fills the pill, what is written on it, and whether it is a sticker. */
const VARIANTS = {
  /** The one main action on a screen. */
  primary: { fill: "brand", ink: "on-brand", outlined: true },
  /** Neutral actions next to a primary one. */
  secondary: { fill: "surface", ink: "ink", outlined: true },
  /** Celebratory / positive actions. */
  lime: { fill: "lime", ink: null, outlined: true },
  /** Low-emphasis actions inside dense UI. */
  ghost: { fill: null, ink: "ink", outlined: false },
  danger: { fill: "danger", ink: null, outlined: true },
} satisfies Record<string, { fill: ColorName | null; ink: ColorName | null; outlined: boolean }>;

const FIXED_INK = { lime: INK_ON_BRIGHT, danger: INK_ON_BRIGHT } as const;

const SIZES = {
  sm: { height: 36, paddingHorizontal: 16, fontSize: 14 },
  md: { height: 44, paddingHorizontal: 20, fontSize: 15 },
  lg: { height: 56, paddingHorizontal: 28, fontSize: 18 },
} as const;

/** Between the icon, the words and the chevron, and how large an icon is on each size. */
const GAP = 8;
const ICON = { sm: 14, md: 16, lg: 20 } as const;

export interface ButtonProps {
  children: ReactNode;
  onPress?: () => void;
  /** The menu of what the button stands in (a card in a message): held, it does not press. */
  onLongPress?: () => void;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: ReactNode;
  /** Only the icon is seen, where the words have no room (`NewButton`): they stay what a screen reader says. */
  iconAlone?: boolean;
  /** After the words: a chevron when the button opens more. */
  trailing?: ReactNode;
  /** The words in another colour than the variant's (a quiet button in the brand colour, or on a bright card). */
  tint?: WordColor | "on-bright";
  /**
   * Every text the button may carry while it is on screen (フォロー, フォロー中): it is as wide as the
   * widest of them from the start, so a press moves nothing beside it (`docs/develop/ui.md`).
   */
  labels?: readonly ButtonLabel[];
  loading?: boolean;
  /**
   * What it does is under way already, whoever began it: the same spinner, and it still takes a press, which
   * joins (another try of a read, `TryAgain`).
   */
  busy?: boolean;
  disabled?: boolean;
  /** Why it cannot be done now: it stays where it is, dimmed, and says so when it is pressed. */
  refused?: string;
  /** As wide as its place, with nothing beside it that could give way: words too long for one line `wrap`. */
  block?: boolean;
  /** In the middle of a column whose contents are centred: by itself a button stands at the column's start. */
  center?: boolean;
  /** Words too long for one line go on a second one instead of being cut, between words or Japanese phrases. */
  wrap?: boolean;
  testID?: string;
  /** What a screen reader says; the words on the button when they are text. */
  accessibilityLabel?: string;
}

/** A text a button may carry, `opens` when a chevron follows it then (the web's `ButtonLabel`). */
export type ButtonLabel = string | { text: string; opens: boolean };

/** The words of a button whose children are text, as one string. */
function wordsOf(children: ReactNode): string | undefined {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (
    Array.isArray(children) &&
    children.every((c) => typeof c === "string" || typeof c === "number")
  )
    return children.join("");
  return undefined;
}

/**
 * A pressable pill with the "sticker" outline; it sinks into its shadow while pressed.
 *
 * Styled with a plain `style` object: NativeWind drops a `style` function
 * (`({ pressed }) => …`) from a component that also has a `className`, which
 * once left this button a flat rectangle. Pressed is state here instead.
 */
export function Button({
  children,
  onPress,
  onLongPress,
  variant = "primary",
  size = "md",
  icon,
  iconAlone,
  trailing,
  tint,
  labels,
  loading,
  busy = loading,
  disabled,
  refused,
  block = false,
  center,
  wrap = block,
  testID,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();
  const [pressed, setPressed] = useState(false);
  const words = wordsOf(children);
  // Words that may take a second line are as wide as the button then: an icon beside them would stand at its edge.
  const iconInWords = wrap && Boolean(icon) && !iconAlone && words !== undefined;
  const look = VARIANTS[variant];
  const { fontSize, height, paddingHorizontal } = SIZES[size];
  const ink = tint
    ? tint === "on-bright"
      ? INK_ON_BRIGHT
      : colors[`word-${tint}`]
    : look.ink
      ? colors[look.ink]
      : FIXED_INK[variant as keyof typeof FIXED_INK];
  const fill = look.fill ? colors[look.fill] : pressed ? colors["surface-2"] : "transparent";
  const inactive = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      // Labelled with its words even though they are on it: Android writes "busy" into the
      // content description while loading and, when nothing else is in it, never takes it out
      // again, so the button would be read (and found by tests) as "busy" for good.
      accessibilityLabel={accessibilityLabel ?? words}
      accessibilityState={{ disabled: Boolean(inactive), busy: Boolean(busy) }}
      accessibilityHint={refused}
      disabled={inactive}
      onPress={refused ? () => explain(refused) : onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={iconAlone ? 6 : undefined}
      style={[
        wrap ? { minHeight: height, paddingVertical: 6 } : { height },
        {
          ...(iconAlone ? { width: height } : { paddingHorizontal }),
          // One under the other: the room of `labels` (no height) and the face, each centred.
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 999,
          backgroundColor: fill,
          alignSelf: block ? "stretch" : center ? "center" : "flex-start",
          opacity: inactive && !loading ? 0.5 : refused ? 0.55 : 1,
          // The outline's room, also without one: a button may turn from one look into the other.
          borderWidth: 2,
          borderColor: "transparent",
        },
        look.outlined && sticker(colors, pressed ? "sm" : "md"),
        look.outlined && pressed && { transform: [{ translateY: 2 }] },
      ]}
    >
      {/* What is on it stays laid out, out of sight, under the spinner: the button keeps its size. */}
      <View
        style={{
          maxWidth: "100%",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: GAP,
          opacity: busy ? 0 : 1,
        }}
      >
        {!iconInWords && icon}
        {iconAlone ? null : typeof children === "string" || Array.isArray(children) ? (
          <Text
            numberOfLines={wrap ? undefined : 1}
            style={[
              { color: ink, fontSize, fontWeight: "900" },
              wrap && { flexShrink: 1, textAlign: "center" },
            ]}
          >
            {iconInWords && (
              // It stands on the line the letters stand on: a little lower, it is level with their middle.
              <View style={{ paddingEnd: GAP, transform: [{ translateY: fontSize / 6 }] }}>
                {icon}
              </View>
            )}
            {wrap && words !== undefined ? keptWhole(words) : children}
          </Text>
        ) : (
          children
        )}
        {trailing}
      </View>
      {labels && (
        // The room of every text the button may carry, without height, sight or a voice.
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ height: 0, opacity: 0, overflow: "hidden" }}
        >
          {labels.map((label) => {
            const { text, opens } =
              typeof label === "string" ? { text: label, opens: false } : label;
            const beside = (icon ? 1 : 0) + (opens ? 1 : 0);
            return (
              <Text
                key={text}
                numberOfLines={1}
                style={{ fontSize, fontWeight: "900", paddingEnd: beside * (ICON[size] + GAP) }}
              >
                {text}
              </Text>
            );
          })}
        </View>
      )}
      {busy && (
        <ActivityIndicator
          color={ink}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        />
      )}
    </Pressable>
  );
}
