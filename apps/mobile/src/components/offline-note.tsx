import { onlineManager } from "@tanstack/react-query";
import { WifiOff } from "lucide-react-native";
import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

const subscribe = (changed: () => void) => onlineManager.subscribe(changed);
const isOnline = () => onlineManager.isOnline();

/** Whether the phone has a network (`#/lib/query` tells TanStack Query; this reads it). */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, isOnline, isOnline);
}

/**
 * Says that the phone is offline: what is on screen is what was last seen, not what is true now.
 * It stands in a line the screen keeps for it (under the header's title, `header-title.tsx`; the second
 * line of a conversation's header; the map's line under the place), so that it covers nothing and
 * moves nothing when the network comes and goes. The screens read again by themselves then.
 */
export function OfflineLine({ className = "" }: { className?: string }) {
  const { t } = useTranslation();
  const online = useOnline();
  const { colors } = useTheme();
  if (online) return null;
  return (
    <View
      testID="offline-note"
      accessible
      accessibilityRole="alert"
      accessibilityLabel={t("common:state.offline")}
      className={`flex-row items-center gap-1 ${className}`}
    >
      <WifiOff size={11} color={colors["ink-soft"]} />
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        className="text-[11px] leading-[13px] font-black text-ink-soft"
      >
        {t("common:state.offline")}
      </Text>
    </View>
  );
}
