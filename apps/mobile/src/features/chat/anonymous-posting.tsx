import type { chat } from "@tokuly/api";
import { playTime } from "@tokuly/core/chat";
import { Hourglass } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useNowUntil } from "#/lib/clock";
import { useTheme } from "#/lib/theme";
import { slowModeText } from "./text";

/** Above the text field, for who waits between two messages. */
export function SlowModeLine({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <View testID="slow-mode" className="flex-row items-center gap-1 px-1">
      <Hourglass size={14} color={colors["ink-soft"]} />
      <Text className="text-xs font-bold text-ink-soft">
        {`${t("anonymous.slowMode")} · ${slowModeText(conversation.slowModeSeconds)}`}
      </Text>
    </View>
  );
}

/**
 * Where the send button is, while the next message waits: how long still (nothing while the last
 * one is on its way).
 */
export function SlowModeWait({ until }: { until: number | undefined }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const now = useNowUntil(until, 1000);
  const left = playTime(Math.ceil(Math.max(0, (until ?? 0) - now) / 1000));
  return (
    <View
      testID="slow-mode-wait"
      accessible
      accessibilityRole="button"
      accessibilityState={{ disabled: true }}
      accessibilityLabel={
        until === undefined ? t("composer.send") : t("anonymous.wait", { time: left })
      }
      className="h-11 w-11 items-center justify-center rounded-full bg-surface-3"
    >
      {until === undefined ? (
        <Hourglass size={20} color={colors["ink-soft"]} />
      ) : (
        <Text className="text-xs font-black text-ink-soft">{left}</Text>
      )}
    </View>
  );
}
