import { LOW_BATTERY } from "@tokuly/core/map";
import { Battery, BatteryCharging, BatteryLow } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

/** How full a friend's battery is: green while it charges, red when it is nearly empty, as the web's. */
export function BatteryBadge({ percent, charging }: { percent: number; charging: boolean }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const low = percent <= LOW_BATTERY && !charging;
  const Icon = charging ? BatteryCharging : low ? BatteryLow : Battery;
  const look = low
    ? { box: "bg-danger", text: "text-[#17122b]", icon: "#17122b" }
    : charging
      ? { box: "bg-mint", text: "text-[#17122b]", icon: "#17122b" }
      : { box: "bg-surface", text: "text-ink", icon: colors.ink };
  return (
    <View
      accessible
      accessibilityLabel={[t("battery", { percent }), charging && t("charging")]
        .filter(Boolean)
        .join(" · ")}
      className={`flex-row items-center gap-0.5 rounded-full border border-ink px-1.5 py-0.5 ${look.box}`}
    >
      <Icon size={12} color={look.icon} />
      <Text className={`text-[10px] font-black ${look.text}`}>{percent}</Text>
    </View>
  );
}
