import type { ComponentProps } from "react";
import { Switch as PlatformSwitch } from "react-native";
import { useTheme } from "#/lib/theme";

/** The platform's switch in the theme's colours; the one every screen uses. */
export function Switch(
  props: Omit<ComponentProps<typeof PlatformSwitch>, "trackColor" | "thumbColor"> & {
    /** What a screen reader says of it. */
    accessibilityLabel: string;
  },
) {
  const { colors } = useTheme();
  return (
    <PlatformSwitch
      {...props}
      trackColor={{ true: colors.brand, false: colors["surface-3"] }}
      thumbColor="#ffffff"
    />
  );
}
