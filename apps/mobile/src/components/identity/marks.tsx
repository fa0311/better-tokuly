import { BadgeCheck, Bot } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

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
      <BadgeCheck color={colors["word-brand"]} size={size} strokeWidth={2.5} />
    </View>
  );
}

/** The bot mark, the web's pill: an account that is a bot, never a person; after the verified mark. */
export function BotMark() {
  const { t } = useTranslation("common");
  return (
    <View
      testID="bot-mark"
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("identity.bot")}
      className="min-h-5 flex-row items-center gap-0.5 rounded-full border-2 border-ink bg-sky px-1.5"
    >
      <Bot color={INK_ON_BRIGHT} size={12} />
      <Text className="text-[10px] leading-[14px] font-black" style={{ color: INK_ON_BRIGHT }}>
        {t("identity.bot")}
      </Text>
    </View>
  );
}
