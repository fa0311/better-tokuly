import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { aiMessageUseAnswer, asksAiMessageUse, chatKeys, putAnswer } from "@tokuly/core/chat";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { NotRead, notRead, Skeleton } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { useWrite } from "#/features/session/use-write";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { assistClient, useAssistSettings } from "./ai-settings";

/** Gives the person's answer to whether others may have an AI read their messages. */
function useAnswer(answered?: () => void) {
  const queryClient = useQueryClient();
  return useWrite({
    scope: "ai-message-use",
    namespace: "chat",
    send: (_, allow: boolean) => assistClient().setAiMessageConsent(aiMessageUseAnswer(allow)),
    done: ({ settings }) => {
      queryClient.setQueryData(chatKeys.assistSettings, settings);
      answered?.();
    },
    once: true,
  });
}

/**
 * 「AI に自分のメッセージなどを使ってもいい」, in the AI settings and the privacy settings: whether the
 * people one talks with may have an AI read one's messages. A question until it is answered, a
 * switch from then on.
 */
export function AiMessageConsentSwitch() {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const answer = useAnswer();
  // What was answered is not known: the page says so in the switch's place, instead of leaving it out.
  if (notRead(settings))
    return (
      <NotRead
        query={settings}
        namespace="chat"
        compact
        loading={<Skeleton className="h-16 w-full" />}
      />
    );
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
        {/* Two answers of one look: the question leans to neither. */}
        <Button
          testID="ai-message-use-yes"
          size="sm"
          variant="secondary"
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
 * Once per conversation: an AI was used here and the viewer's messages were left out, because they
 * never said whether it may read them. One line over the top of the timeline says so and opens the
 * question. It can arrive while they read: it lies over the list and moves nothing.
 * `room`: what the list keeps free over its first line.
 */
export function AiLeftOutBanner({
  conversation,
  room,
}: {
  conversation: chat.Conversation;
  room: number;
}) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const settings = useAssistSettings();
  // Open until it is closed or answered here, whatever is read again meanwhile.
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const answer = useAnswer(close);
  const putOff = useWrite({
    scope: "ai-message-use",
    namespace: "chat",
    send: (_, conversationId: string) =>
      putAnswer(queryClient, conversationId, () =>
        assistClient().putOffAiMessageQuestion({ conversationId }),
      ),
    done: close,
    once: true,
  });
  const busy = answer.isPending || putOff.isPending;
  const choice = (key: "yes" | "no" | "notNow", onPress: () => void) => (
    <Button
      testID={`ai-left-out-${key}`}
      variant="secondary"
      block
      disabled={busy}
      onPress={onPress}
    >
      {t(`aiConsent.${key}`)}
    </Button>
  );
  return (
    <>
      {asksAiMessageUse(conversation, settings.data) && (
        <Pressable
          testID="ai-left-out"
          accessibilityRole="button"
          onPress={() => setOpen(true)}
          style={{ top: 4 + room }}
          className="absolute inset-x-3 h-11 flex-row items-center gap-2 rounded-full border-2 border-line bg-sky px-4"
        >
          <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-black text-[#17122b]">
            {t("aiConsent.leftOutShort")}
          </Text>
          <ChevronRight size={16} color={INK_ON_BRIGHT} />
        </Pressable>
      )}
      <Sheet visible={open} onClose={close} dismissible={!busy} testID="ai-left-out-question">
        <View className="shrink gap-3 px-3 pt-2 pb-1">
          <Heading centered>{t("aiConsent.leftOut")}</Heading>
          {/* The answers stay in reach on a small phone or with large text. */}
          <ScrollView className="shrink grow-0">
            <Text className="text-sm leading-5 text-ink-soft">{t("aiConsent.question")}</Text>
          </ScrollView>
          {choice("yes", () => answer.write(true))}
          {choice("no", () => answer.write(false))}
          {choice("notNow", () => putOff.write(conversation.id))}
        </View>
      </Sheet>
    </>
  );
}
