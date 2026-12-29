import type { ReactNode } from "react";
import { Text, View, type ViewProps } from "react-native";
import { SteadyText } from "#/components/steady-text";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";

const TONES = {
  surface: "bg-surface",
  sun: "bg-sun",
  lime: "bg-lime",
  brand: "bg-brand",
  brandSoft: "bg-brand-soft",
} as const;

/**
 * A sticker-outlined panel, as the web's `Card`: for standalone blocks, not for list rows. The
 * padding and the layout inside are the caller's `className`; `tone` is its paper.
 */
export function Card({
  className = "",
  tone = "surface",
  style,
  ...props
}: ViewProps & { className?: string; tone?: keyof typeof TONES }) {
  const { colors } = useTheme();
  return (
    <View
      className={`rounded-card ${TONES[tone]} ${className}`}
      style={[sticker(colors), style]}
      {...props}
    />
  );
}

/** A quiet panel without the outline, for grouping inside pages (the web's `Panel`). */
export function Panel({ className = "", ...props }: ViewProps & { className?: string }) {
  return <View className={`rounded-card bg-surface p-4 ${className}`} {...props} />;
}

const CHIP_TONES = {
  quiet: { box: "bg-surface-2", text: "text-ink-soft" },
  gray: { box: "bg-surface-3", text: "text-ink-soft" },
  /** On a coloured or a grey paper. */
  paper: { box: "bg-surface", text: "text-ink-soft" },
  brand: { box: "bg-brand", text: "text-on-brand" },
  brandSoft: { box: "bg-brand-soft", text: "text-brand-strong" },
  ink: { box: "bg-ink", text: "text-bg" },
  sun: { box: "bg-sun", text: "" },
  lime: { box: "bg-lime", text: "" },
  sky: { box: "bg-sky", text: "" },
  mint: { box: "bg-mint", text: "" },
  pink: { box: "bg-pink", text: "text-white" },
  coral: { box: "bg-coral", text: "text-white" },
  danger: { box: "bg-danger", text: "text-white" },
  live: { box: "bg-live", text: "text-white" },
} as const;

export type ChipTone = keyof typeof CHIP_TONES;

/**
 * The one small rounded label: a count, a state, a tag, a word on a colour (the web's `Chip`). It is
 * read, not pressed: what narrows a list is a `FilterChip`.
 */
export function Chip({
  tone = "quiet",
  icon,
  others,
  children,
  testID,
}: {
  tone?: ChipTone;
  /** Before the word, 12 px. */
  icon?: ReactNode;
  /** What it may say next (`SteadyText`): it is as wide as the longest from the start. */
  others?: readonly string[];
  children: string;
  testID?: string;
}) {
  const { box, text } = CHIP_TONES[tone];
  const word = {
    className: `shrink text-xs font-bold ${text}`,
    // The bright papers are bright in the dark too.
    style: text === "" ? { color: INK_ON_BRIGHT } : undefined,
  };
  // As wide as its word in a column, and level with what is taller beside it in a row: the outer box is
  // what the page places.
  return (
    <View className="max-w-full flex-row">
      <View
        testID={testID}
        className={`min-h-6 max-w-full flex-row items-center gap-1 self-start rounded-full px-2.5 ${box}`}
      >
        {icon}
        {others ? (
          <SteadyText single others={others} {...word}>
            {children}
          </SteadyText>
        ) : (
          <Text numberOfLines={1} {...word}>
            {children}
          </Text>
        )}
      </View>
    </View>
  );
}
