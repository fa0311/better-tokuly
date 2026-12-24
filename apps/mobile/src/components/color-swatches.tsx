import { luminance } from "@tokuly/core/theme";
import { Check } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

/**
 * One colour among a few, as round swatches; empty is "the default" (`defaultLabel`), or none
 * where there is no default: the chosen one is then pressed again to choose none. A stored
 * colour that is not among them (chosen freely on the web) has a swatch of its own, last.
 */
export function ColorSwatches({
  colors,
  value,
  onChange,
  label,
  defaultLabel,
  testID,
}: {
  colors: readonly string[];
  /** `#rrggbb`, or empty for the default or none. */
  value: string;
  onChange(value: string): void;
  /** What a screen reader calls a colour. */
  label(color: string): string;
  defaultLabel?: string;
  /** A swatch's test ID is `<testID>-<rrggbb>`, or `<testID>-default`. */
  testID: string;
}) {
  const theme = useTheme();
  const own = value && !colors.includes(value) ? [value] : [];
  return (
    <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
      {[...(defaultLabel ? [""] : []), ...colors, ...own].map((color) => {
        const on = color === value;
        return (
          <Pressable
            key={color || "default"}
            testID={`${testID}-${color.slice(1) || "default"}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={color ? label(color) : defaultLabel}
            onPress={() => onChange(on && !defaultLabel ? "" : color)}
            className={`size-11 items-center justify-center rounded-full border-2 ${on ? "border-ink" : "border-line"}`}
            style={{ backgroundColor: color || theme.colors.brand }}
          >
            {on && (
              <Check
                size={20}
                color={color && luminance(color) < 0.18 ? "#ffffff" : INK_ON_BRIGHT}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
