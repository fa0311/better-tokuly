import { Text, View, type ViewProps } from "react-native";
import { sticker, useTheme } from "#/lib/theme";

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

/** A small rounded label: counts, states, tags (the web's `Chip`). */
export function Chip({ children, testID }: { children: string; testID?: string }) {
  return (
    <View
      testID={testID}
      className="h-6 flex-row items-center self-start rounded-full bg-surface-2 px-2.5"
    >
      <Text className="text-xs font-bold text-ink-soft">{children}</Text>
    </View>
  );
}
