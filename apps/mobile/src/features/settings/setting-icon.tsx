import type { IconName, Tint } from "@tokuly/core/navigation";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";
import { NAV_ICONS } from "#/features/navigation/nav-icon";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

/** An icon before a row of the settings, on its tint, as on the web; grey without one: what is off. */
export function IconTile({ icon: Icon, tint }: { icon: LucideIcon; tint?: Tint }) {
  const { colors } = useTheme();
  return (
    <View
      className={`size-10 items-center justify-center rounded-xl border-2 border-ink ${tint ? TINT_CLASS[tint] : "bg-surface-3"}`}
    >
      <Icon size={20} color={tint ? INK_ON_BRIGHT : colors.ink} />
    </View>
  );
}

/** The icon of a group or a page of the settings. */
export function SettingIcon({ icon, tint }: { icon: IconName; tint: Tint }) {
  return <IconTile icon={NAV_ICONS[icon]} tint={tint} />;
}
