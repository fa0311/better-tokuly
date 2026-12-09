import { onlineManager } from "@tanstack/react-query";
import { WifiOff } from "lucide-react-native";
import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "#/lib/theme";

const subscribe = (changed: () => void) => onlineManager.subscribe(changed);
const isOnline = () => onlineManager.isOnline();

/** Whether the phone has a network (`#/lib/query` tells TanStack Query; this reads it). */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, isOnline, isOnline);
}

/**
 * Over every signed-in screen while the phone is offline: what is on screen is what was last
 * seen, not what is true now. It takes no touches and goes when the network is back (the
 * screens read again by themselves then).
 */
export function OfflineNote() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const online = useOnline();
  const { colors } = useTheme();
  if (online) return null;
  return (
    <View
      pointerEvents="none"
      className="absolute right-0 left-0 items-center"
      style={{ top: insets.top + 2 }}
    >
      <View
        testID="offline-note"
        accessibilityRole="alert"
        className="flex-row items-center gap-1.5 rounded-full bg-ink px-3 py-1"
      >
        <WifiOff size={12} color={colors.surface} />
        <Text className="text-[11px] font-black text-surface">{t("common:state.offline")}</Text>
      </View>
    </View>
  );
}
