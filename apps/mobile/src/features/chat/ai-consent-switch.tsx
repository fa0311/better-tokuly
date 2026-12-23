import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { aiMessageUseAnswer, asksAiMessageUse, chatKeys, putAnswer } from "@tokuly/core/chat";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { useWrite } from "#/features/session/use-write";
import { assistClient, useAssistSettings } from "./ai-settings";

/** Gives the person's answer to whether others may have an AI read their messages. */
function useAnswer() {
  const queryClient = useQueryClient();
  return useWrite({
    scope: "ai-message-use",
    namespace: "chat",
    send: (_, allow: boolean) => assistClient().setAiMessageConsent(aiMessageUseAnswer(allow)),
    done: ({ settings }) => queryClient.setQueryData(chatKeys.assistSettings, settings),
    once: true,
  });
}

/**
 * 「AI に自分のメッセージを使ってもいい」, in the AI settings and the privacy settings: whether the
 * people one talks with may have an AI read one's messages. A question until it is answered, a
 * switch from then on.
 */
export function AiMessageConsentSwitch() {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const answer = useAnswer();
  const data = settings.data;
  if (!data) return null;
  if (data.messageUseAnswered)
    return (
      <SwitchRow
        testID="privacy-ai-messages"
        label={t("aiConsent.label")}
        hint={t("aiConsent.hint")}
        value={answer.asked ?? data.allowMessageUse}
        disabled={answer.isPending}
        onChange={answer.write}
      />
    );
  return (
    <View testID="ai-message-use" className="gap-2 p-4">
      <Text className="text-base font-bold text-ink">{t("aiConsent.label")}</Text>
      <Text className="text-sm text-ink-soft">{t("aiConsent.question")}</Text>
      <Text className="text-sm font-bold text-ink-soft">{t("aiConsent.unanswered")}</Text>
      <View className="flex-row gap-2">
        <Button
          testID="ai-message-use-yes"
          size="sm"
          disabled={answer.isPending}
          onPress={() => answer.write(true)}
        >
          {t("aiConsent.yes")}
        </Button>
        <Button
          testID="ai-message-use-no"
          size="sm"
          variant="secondary"
          disabled={answer.isPending}
          onPress={() => answer.write(false)}
        >
          {t("aiConsent.no")}
        </Button>
      </View>
    </View>
  );
}

/**
 * Over the top of the timeline, once per conversation: an AI was used here and the viewer's
 * messages were left out, because they never said whether it may read them. Says so, and asks. It
 * can arrive while they read, so it lies over the messages and moves none of them.
 */
export function AiLeftOutBanner({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const settings = useAssistSettings();
  const answer = useAnswer();
  const putOff = useWrite({
    scope: "ai-message-use",
    namespace: "chat",
    send: (_, conversationId: string) =>
      putAnswer(queryClient, conversationId, () =>
        assistClient().putOffAiMessageQuestion({ conversationId }),
      ),
    done: () => {},
    once: true,
  });
  if (!asksAiMessageUse(conversation, settings.data)) return null;
  const busy = answer.isPending || putOff.isPending;
  return (
    <View
      testID="ai-left-out"
      className="absolute inset-x-3 top-2 gap-2 rounded-2xl bg-sky px-4 py-3"
    >
      <Text className="font-black text-[#17122b]">{t("aiConsent.leftOut")}</Text>
      <Text className="text-sm text-[#17122b]">{t("aiConsent.question")}</Text>
      <View className="flex-row flex-wrap gap-2">
        <Button
          testID="ai-left-out-yes"
          size="sm"
          disabled={busy}
          onPress={() => answer.write(true)}
        >
          {t("aiConsent.yes")}
        </Button>
        <Button
          testID="ai-left-out-no"
          size="sm"
          variant="secondary"
          disabled={busy}
          onPress={() => answer.write(false)}
        >
          {t("aiConsent.no")}
        </Button>
        <Button
          testID="ai-left-out-later"
          size="sm"
          variant="secondary"
          disabled={busy}
          onPress={() => putOff.write(conversation.id)}
        >
          {t("aiConsent.notNow")}
        </Button>
      </View>
    </View>
  );
}
