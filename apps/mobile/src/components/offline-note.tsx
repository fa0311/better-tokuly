import { onlineManager } from "@tanstack/react-query";
import { WifiOff } from "lucide-react-native";
import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

const subscribe = (changed: () => void) => onlineManager.subscribe(changed);
const isOnline = () => onlineManager.isOnline();

/** Whether the phone has a network (`#/lib/query` tells TanStack Query; this reads it). */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, isOnline, isOnline);
}

/**
 * Says that the phone is offline: what is on screen is what was last seen, not what is true now.
 * It stands in a line the screen keeps for it (under the header's title, `HeaderTitle`; the second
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

/**
 * The title in the navigator's header (`headerTitle` of both navigators), with the room under it
 * for `OfflineLine`: the title itself stands where the system's would.
 */
export function HeaderTitle({ children }: { children?: string }) {
  const { colors } = useTheme();
  return (
    <View className="justify-center">
      {/* Drawn by hand: a screen's title in its bar. */}
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        // A title longer than its room is written smaller before it is cut.
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        maxFontSizeMultiplier={1.2}
        style={{ color: colors.ink, fontWeight: "900", fontSize: Platform.OS === "ios" ? 17 : 20 }}
      >
        {children}
      </Text>
      {/* As wide as its words, whatever the width of the title above. */}
      <OfflineLine className="absolute top-full left-0 -mt-1 w-48" />
    </View>
  );
}
