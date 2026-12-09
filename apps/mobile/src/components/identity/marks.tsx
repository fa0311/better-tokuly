import { BadgeCheck, Bot } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useTheme } from "#/lib/theme";

/**
 * The verified mark: one icon in the brand colour with one label, after the name wherever the name
 * is shown. Other meanings (an official stamp pack, a verified link) use a different mark.
 */
export function VerifiedMark({ size = 16 }: { size?: number }) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  return (
    <View
      testID="verified-mark"
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("identity.verified")}
    >
      <BadgeCheck color={colors.brand} size={size} strokeWidth={2.5} />
    </View>
  );
}

/** The bot mark: an account that is a bot, never a person; after the verified mark. */
export function BotMark({ size = 16 }: { size?: number }) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  return (
    <View
      testID="bot-mark"
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("identity.bot")}
    >
      <Bot color={colors["ink-soft"]} size={size} strokeWidth={2.5} />
    </View>
  );
}
