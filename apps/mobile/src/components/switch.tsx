import type { ComponentProps } from "react";
import { Switch as PlatformSwitch, View } from "react-native";
import { useTheme } from "#/lib/theme";

/**
 * The platform's switch in the theme's colours; the one every screen uses. The web's has an ink outline,
 * which the platform's has no room for: here the thumb has the ink, so that it can be told from any ground,
 * and the empty track a tone that stays to be seen. One that cannot be turned is the same switch faded, as
 * on the web. It fades by itself: nothing round it does.
 */
export function Switch(
  props: Omit<ComponentProps<typeof PlatformSwitch>, "trackColor" | "thumbColor"> & {
    /** What a screen reader says of it. */
    accessibilityLabel: string;
  },
) {
  const { colors } = useTheme();
  return (
    // Faded as one picture: the track does not show through the thumb.
    <View className={props.disabled ? "opacity-50" : ""} needsOffscreenAlphaCompositing>
      <PlatformSwitch
        {...props}
        trackColor={{ true: colors.brand, false: colors["ink-faint"] }}
        thumbColor={colors.ink}
      />
    </View>
  );
}
