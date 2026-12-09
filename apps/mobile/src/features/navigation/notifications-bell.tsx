import { NOTIFICATIONS } from "@tokuly/core/navigation";
import { router } from "expo-router";
import { Bell } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";
import { useBadges } from "#/seams/badges";

/**
 * The way in to the notifications: a bell with its count, in the map's chrome and on じぶん.
 * The notifications are no tab.
 */
export function NotificationsBell({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const count = useBadges()[NOTIFICATIONS.badge] ?? 0;
  return (
    <Pressable
      testID="notifications-bell"
      accessibilityRole="button"
      accessibilityLabel={
        count > 0
          ? `${t("common:nav.notifications")} ${count > 99 ? "99+" : count}`
          : t("common:nav.notifications")
      }
      onPress={() => router.push("/notifications")}
      className={`size-12 items-center justify-center rounded-full bg-surface active:bg-surface-2 ${className ?? ""}`}
    >
      <Bell size={22} color={colors.ink} />
      {count > 0 && (
        <View className="absolute -top-0.5 -right-0.5 min-w-5 items-center rounded-full bg-pink px-1">
          <Text className="text-xs font-black text-[#17122b]">{count > 99 ? "99+" : count}</Text>
        </View>
      )}
    </Pressable>
  );
}
