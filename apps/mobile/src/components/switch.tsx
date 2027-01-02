import type { ComponentProps } from "react";
import { Switch as PlatformSwitch, View } from "react-native";
import { useTheme } from "#/lib/theme";

/**
 * The platform's switch in the theme's colours; the one every screen uses. One that cannot be turned is
 * the same switch faded, as the web's: that one keeps its ink outline at half strength, which the
 * platform's has no room for, so here the thumb has the ink and the empty track a tone that stays to be seen.
 * It fades by itself: nothing round it does.
 */
export function Switch(
  props: Omit<ComponentProps<typeof PlatformSwitch>, "trackColor" | "thumbColor"> & {
    /** What a screen reader says of it. */
    accessibilityLabel: string;
  },
) {
  const { colors } = useTheme();
  const { disabled } = props;
  return (
    // Faded as one picture: the track does not show through the thumb.
    <View className={disabled ? "opacity-50" : ""} needsOffscreenAlphaCompositing>
      <PlatformSwitch
        {...props}
        trackColor={{ true: colors.brand, false: colors[disabled ? "ink-faint" : "surface-3"] }}
        thumbColor={disabled ? colors.ink : "#ffffff"}
      />
    </View>
  );
}
