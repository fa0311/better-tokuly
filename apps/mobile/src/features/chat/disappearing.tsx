import type { chat } from "@tokuly/api";
import { canSetDisappearing, disappearingTimes, isSecret } from "@tokuly/core/chat";
import { Timer } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SelectField } from "#/components/form-rows";
import { Section } from "#/components/page";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { disappearingTimeText } from "./text";

/** Beside the conversation's name while its messages disappear, as on the web. */
export function DisappearingMark({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const seconds = conversation.disappearAfterSeconds;
  if (seconds === 0) return null;
  return (
    <Timer
      testID="disappearing-mark"
      size={14}
      color={colors["ink-soft"]}
      accessibilityLabel={t("disappearing.badge", { time: disappearingTimeText(seconds) })}
    />
  );
}

/**
 * How long messages stay in the conversation: a choice for who may set it,
 * the time as it is for the other members. What to know about it stands under the time, as on the web.
 */
export function DisappearingSection({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  const seconds = conversation.disappearAfterSeconds;
  if (isSecret(conversation)) return null;
  const set = canSetDisappearing(conversation);
  if (!set && seconds === 0) return null;
  const offered = disappearingTimes(conversation);
  const times = offered.includes(seconds) ? offered : [...offered, seconds];
  return (
    <View className="gap-1.5">
      <Section>
        {set ? (
          <SelectField
            testID="info-disappearing"
            label={t("disappearing.title")}
            value={String(seconds)}
            onChange={(next) => void actions.setDisappearing(conversation, Number(next))}
            options={times.map((time) => ({
              value: String(time),
              label: disappearingTimeText(time),
            }))}
          />
        ) : (
          <View testID="info-disappearing" className="px-4 py-3">
            <Text className="text-base font-bold text-ink">{t("disappearing.title")}</Text>
            <Text className="pt-1 text-sm font-black text-ink">
              {disappearingTimeText(seconds)}
            </Text>
          </View>
        )}
      </Section>
      <Text className="px-4 text-sm text-ink-soft">
        {set
          ? `${t("disappearing.lead")}\n${t("disappearing.caution")}`
          : t("disappearing.managersOnly")}
      </Text>
    </View>
  );
}
