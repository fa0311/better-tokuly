import type { LucideIcon } from "lucide-react-native";
import { Text, View } from "react-native";
import { SteadyText } from "#/components/steady-text";
import { Switch } from "#/components/switch";
import { useTheme } from "#/lib/theme";

/** A line above the button that posts, with a switch: the same in every composer. */
export function PostSwitch({
  icon: Icon,
  label,
  hint,
  otherHints = [],
  value,
  onChange,
  disabled = false,
  dark = false,
  hidden = false,
  testID,
}: {
  icon: LucideIcon;
  label: string;
  hint: string;
  /** What the hint may become while the composer is open: nothing around it moves then. */
  otherHints?: readonly string[];
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** Over a picture. */
  dark?: boolean;
  /** Its room alone: whether it is offered is still being read. */
  hidden?: boolean;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    // Drawn by hand: the switch of a composer.
    <View
      className={`min-h-12 flex-row items-center gap-3 rounded-2xl px-3 py-1 ${dark ? "border border-white/25 bg-black/55" : "bg-surface-2"} ${hidden ? "opacity-0" : ""}`}
    >
      <Icon size={20} color={dark ? "#ffffff" : colors["word-coral"]} />
      <View className="flex-1">
        <Text className={`text-sm font-black ${dark ? "text-white" : "text-ink"}`}>{label}</Text>
        <SteadyText
          others={otherHints}
          className={`text-xs ${dark ? "text-white" : "text-ink-soft"}`}
        >
          {hint}
        </SteadyText>
      </View>
      {/* As in a `SwitchRow`, it fades by itself: the words say why it is off. */}
      <Switch
        testID={testID}
        accessibilityLabel={label}
        accessibilityHint={hint}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
      />
    </View>
  );
}
