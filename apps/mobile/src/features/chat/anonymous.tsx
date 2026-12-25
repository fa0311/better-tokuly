import type { chat } from "@tokuly/api";
import { isAnonymous } from "@tokuly/core/chat";
import { VenetianMask } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

/**
 * What being anonymous in a group is and is not, said where a person makes or joins one: hidden
 * from the other members, not from who runs the service.
 */
export function AnonymousNotice() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <View testID="anonymous-notice" className="flex-row gap-3 rounded-2xl bg-surface-2 px-4 py-3">
      <VenetianMask size={20} color={colors.ink} />
      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-sm font-black text-ink">{t("anonymous.notice.title")}</Text>
        <Text className="text-sm text-ink">{t("anonymous.notice.members")}</Text>
        <Text className="text-sm text-ink">{t("anonymous.notice.operator")}</Text>
      </View>
    </View>
  );
}

/** Beside the name of a group whose members are personas. */
export function AnonymousMark({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  if (!isAnonymous(conversation)) return null;
  return (
    <VenetianMask
      testID="anonymous-mark"
      size={15}
      color={colors["ink-soft"]}
      accessibilityLabel={t("anonymous.badge")}
    />
  );
}
