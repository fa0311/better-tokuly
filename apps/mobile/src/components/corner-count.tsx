import { Text, View, type ViewProps } from "react-native";

/**
 * How far a rail that scrolls draws its content below its own top, so that a count on a corner is
 * not cut off, and how it takes that room back: the rail stands where it would without a count.
 */
export const CORNER_ROOM = { rail: "-mt-1", content: "pt-1" } as const;

/**
 * A small count on the corner of a tab or a chip (the web's `badge`): it takes no room, so it comes
 * and goes without moving what it stands on. What it stands on says the count in its own name.
 */
export function CornerCount({ count, ...props }: { count: number } & ViewProps) {
  return (
    <View
      pointerEvents="none"
      {...props}
      className="absolute -top-1 -right-0.5 h-4 min-w-4 items-center justify-center rounded-full bg-pink px-1"
    >
      <Text
        allowFontScaling={false}
        className="text-[10px] leading-4 font-black text-white"
        style={{ fontVariant: ["tabular-nums"], includeFontPadding: false }}
      >
        {count}
      </Text>
    </View>
  );
}
