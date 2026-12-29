import ExpoSlider from "@expo/ui/community/slider";
import { Text, View } from "react-native";
import { useTheme } from "#/lib/theme";
import { DragArea } from "./drag-area";

/** Android draws a mark at every step: past so many they are a bar of dots, and it glides instead. */
const MARKS = 50;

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
  bare = false,
  disabled,
  testID,
}: {
  /** `undefined`: nobody knows it yet. The track stands there alone, as on the web. */
  value: number | undefined;
  onChange(value: number): void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  valueText?: string;
  /** Without the line above it, where the screen shows the value itself; a screen reader reads both. */
  bare?: boolean;
  disabled?: boolean;
  testID?: string;
}) {
  const { colors } = useTheme();
  const shown = valueText ?? String(value ?? "");
  return (
    <View className="gap-1">
      {!bare && (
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
      )}
      <DragArea>
        <ExpoSlider
          testID={testID}
          value={value ?? min}
          minimumValue={min}
          maximumValue={max}
          step={(max - min) / step > MARKS ? undefined : step}
          disabled={disabled}
          minimumTrackTintColor={colors.brand}
          thumbTintColor={value === undefined ? "transparent" : colors.brand}
          accessibilityLabel={`${label} ${shown}`}
          onValueChange={(next) => onChange(Math.round(next / step) * step)}
          style={{ height: 44 }}
        />
      </DragArea>
    </View>
  );
}
