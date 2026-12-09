import ExpoSlider from "@expo/ui/community/slider";
import { Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

/**
 * A single-thumb slider for picking a number in a range (a radius, a level), as the web's
 * `Slider`: the platform's own (SwiftUI, Material 3) through `@expo/ui`, under its label and the
 * value as words (`valueText`, which a screen reader reads too). `onChange` fires while dragging.
 */
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  valueText,
  disabled,
  testID,
}: {
  value: number;
  onChange(value: number): void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  valueText?: string;
  disabled?: boolean;
  testID?: string;
}) {
  const { colors } = useTheme();
  const shown = valueText ?? String(value);
  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-between px-1">
        <Text className="text-sm font-bold text-ink-soft">{label}</Text>
        <Text
          testID={testID && `${testID}-value`}
          className="font-black text-ink"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {shown}
        </Text>
      </View>
      <ExpoSlider
        testID={testID}
        value={value}
        minimumValue={min}
        maximumValue={max}
        step={step}
        disabled={disabled}
        minimumTrackTintColor={colors.brand}
        thumbTintColor={colors.brand}
        accessibilityLabel={`${label} ${shown}`}
        onValueChange={(next) => onChange(Math.round(next / step) * step)}
        style={{ height: 44 }}
      />
    </View>
  );
}
