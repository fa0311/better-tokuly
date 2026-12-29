import type { IconName, Tint } from "@tokuly/core/navigation";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { View } from "react-native";
import { NAV_ICONS } from "#/features/navigation/nav-icon";

/** The icon of a group or a page of the settings, on its tint, as on the web. */
export function SettingIcon({ icon, tint }: { icon: IconName; tint: Tint }) {
  const Icon = NAV_ICONS[icon];
  return (
    <View
      className={`size-10 items-center justify-center rounded-xl border-2 border-ink ${TINT_CLASS[tint]}`}
    >
      <Icon size={20} color="#17122b" />
    </View>
  );
}
