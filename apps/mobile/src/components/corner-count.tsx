import { Text, View, type ViewProps } from "react-native";

/**
 * How far a rail that scrolls draws its content below its own top, so that what stands on a corner
 * is not cut off, and how it takes that room back: the rail stands where it would without.
 */
export const CORNER_ROOM = { rail: "-mt-1", content: "pt-1" } as const;

/** Out of the row it stands in, so the row is as wide with it as without: a style, which the component tests see. */
const OUT_OF_THE_ROW = { position: "absolute" } as const;

/**
 * A small count on the corner of a tab or a chip (the web's `badge`): it takes no room, so it comes
 * and goes without moving what it stands on. What it stands on says the count in its own name.
 */
export function CornerCount({ count, ...props }: { count: number } & ViewProps) {
  return (
    <View
      pointerEvents="none"
      {...props}
      testID="corner-count"
      style={OUT_OF_THE_ROW}
      className="-top-1 -right-0.5 h-4 min-w-4 items-center justify-center rounded-full bg-pink px-1"
    >
      <Text
        allowFontScaling={false}
        className="text-[10px] leading-4 font-black text-[#17122b]"
        style={{ fontVariant: ["tabular-nums"], includeFontPadding: false }}
      >
        {count}
      </Text>
    </View>
  );
}

/** Something new, on the corner of a chip (the web's boards): as a count, it takes no room. */
export function CornerDot() {
  return (
    <View
      testID="corner-dot"
      pointerEvents="none"
      style={OUT_OF_THE_ROW}
      className="-top-1 -right-1 size-3 rounded-full border-2 border-surface bg-pink"
    />
  );
}
