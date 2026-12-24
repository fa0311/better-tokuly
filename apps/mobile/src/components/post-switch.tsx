import type { LucideIcon } from "lucide-react-native";
import { Switch, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

/** A line above the button that posts, with a switch: the same in every composer. */
export function PostSwitch({
  icon: Icon,
  label,
  hint,
  value,
  onChange,
  disabled = false,
  dark = false,
  seen = disabled ? "opacity-50" : "",
  testID,
}: {
  icon: LucideIcon;
  label: string;
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** Over a picture. */
  dark?: boolean;
  seen?: string;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      className={`min-h-12 flex-row items-center gap-3 rounded-2xl px-3 py-1 ${dark ? "border border-white/25 bg-black/50" : "bg-surface-2"} ${seen}`}
    >
      <Icon size={20} color={dark ? "#ffffff" : colors.coral} />
      <View className="flex-1">
        <Text className={`text-sm font-black ${dark ? "text-white" : "text-ink"}`}>{label}</Text>
        <Text className={`text-xs ${dark ? "text-white/80" : "text-ink-soft"}`}>{hint}</Text>
      </View>
      <Switch
        testID={testID}
        accessibilityLabel={label}
        accessibilityHint={hint}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{ true: colors.brand, false: colors["surface-3"] }}
        thumbColor="#ffffff"
      />
    </View>
  );
}
