import type { ReactNode } from "react";
import { Pressable, Text } from "react-native";
import { sticker, useTheme } from "#/lib/theme";

/** A way on from here: a tag, a query, another place to look. */
export function Pill({
  testID,
  icon,
  label,
  detail,
  onPress,
}: {
  testID: string;
  icon?: ReactNode;
  label: string;
  detail?: string;
  onPress(): void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      onPress={onPress}
      className="h-11 max-w-full flex-row items-center gap-1.5 rounded-full bg-surface px-3.5 active:bg-surface-2"
      style={sticker(colors, "sm")}
    >
      {icon}
      <Text numberOfLines={1} className="shrink text-sm font-bold text-ink">
        {label}
      </Text>
      {detail ? <Text className="text-xs font-bold text-ink-soft">{detail}</Text> : null}
    </Pressable>
  );
}
