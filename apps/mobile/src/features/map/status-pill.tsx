import { ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { sticker, useTheme } from "#/lib/theme";

/**
 * A state shown on the map without opening anything (ghost mode, a trip, the list of what happens);
 * a tap opens the card that changes it, as the chevron says.
 */
export function StatusPill({
  label,
  icon,
  strong = false,
  leads = true,
  busy = false,
  onPress,
  testID,
}: {
  label: string;
  icon: ReactNode;
  /** It changes what friends see. */
  strong?: boolean;
  /** A tap opens a card; without it the tap does what the label says. */
  leads?: boolean;
  /** What the tap does is under way: a spinner in the place of the icon. */
  busy?: boolean;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ busy }}
      onPress={onPress}
      className={`min-h-11 max-w-[288px] flex-row items-center gap-1.5 self-start rounded-full py-2 pl-3 ${leads ? "pr-2" : "pr-3"} active:opacity-70 ${strong ? "bg-ink" : "bg-surface"}`}
      style={sticker(colors, "sm")}
    >
      {busy ? (
        <View className="size-4 items-center justify-center">
          <ActivityIndicator size={16} color={strong ? colors.surface : colors.ink} />
        </View>
      ) : (
        icon
      )}
      <Text
        numberOfLines={1}
        className={`shrink text-sm font-bold ${strong ? "text-surface" : "text-ink"}`}
      >
        {label}
      </Text>
      {leads && <ChevronRight size={14} color={strong ? colors.surface : colors["ink-soft"]} />}
    </Pressable>
  );
}
