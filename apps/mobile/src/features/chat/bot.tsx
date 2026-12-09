import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import { botHint, chatKeys, putAnswer } from "@tokuly/core/chat";
import { router } from "expo-router";
import { Bot, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { BotMark, UserFace } from "#/components/identity";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { conversationClient } from "./data";

/**
 * Tokuly Bot, the AI account of the server: it answers in its direct
 * conversation, and in a group when mentioned (`@tokuly_bot`). The server
 * names it in the assistant settings (`bot`, unset where it does not work);
 * every bot account carries the bot mark (`UserSummary.bot`, `#/components/identity`).
 */

const assistClient = () => api().service(chat.AssistService);
const settingsKey = ["chat", "assist-settings"] as const;

function useAssistSettings() {
  return useQuery({
    queryKey: settingsKey,
    queryFn: async () => (await assistClient().getAssistSettings({})).settings,
  });
}

/**
 * Shown only to the writer, in a group, while what they type mentions the bot
 * but it will not answer them (`botHint`): their switch or their AI assistant
 * is off. Never part of the conversation.
 */
export function BotMentionHint({ text }: { text: string }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const settings = useAssistSettings();
  const enable = useMutation({
    mutationFn: () => assistClient().setBotEnabled({ enabled: true }),
    onSuccess: (response) => queryClient.setQueryData(settingsKey, response.settings),
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
  });
  const hint = botHint(settings.data, text);
  if (!hint) return null;
  return (
    <View
      testID="bot-mention-hint"
      className="flex-row items-center gap-2 rounded-2xl bg-sky px-3 py-2"
    >
      <Text className="min-w-0 flex-1 text-xs font-bold text-[#17122b]">
        {hint === "botOff" ? t("bot.mentionOff") : t("bot.mentionAssistOff")}
      </Text>
      {hint === "botOff" && (
        <Pressable
          testID="bot-mention-turn-on"
          accessibilityRole="button"
          disabled={enable.isPending}
          onPress={() => enable.mutate()}
        >
          <Text className="text-xs font-black text-[#17122b] underline">{t("bot.turnOn")}</Text>
        </Pressable>
      )}
    </View>
  );
}

/**
 * "Talk to Tokuly Bot" at the top of a new chat: opens the conversation
 * with the bot, or offers the switch while it is off (the default under 18).
 * Nothing where the bot does not work.
 */
export function TalkToBotCard() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const settings = useAssistSettings();
  const [opening, setOpening] = useState(false);
  const enable = useMutation({
    mutationFn: (enabled: boolean) => assistClient().setBotEnabled({ enabled }),
    onSuccess: (response) => queryClient.setQueryData(settingsKey, response.settings),
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
  });
  const data = settings.data;
  if (!data?.bot) return null;

  const open = async () => {
    setOpening(true);
    try {
      const { conversation } = await assistClient().openBotConversation({});
      if (!conversation) return;
      queryClient.setQueryData(chatKeys.conversation(conversation.id), conversation, {
        updatedAt: 0,
      });
      router.replace({ pathname: "/chat/[id]", params: { id: conversation.id } });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setOpening(false);
    }
  };

  return (
    <View className="mx-4 my-2 overflow-hidden rounded-2xl border-2 border-ink bg-surface">
      <Pressable
        testID="talk-to-bot"
        accessibilityRole="button"
        disabled={!data.botEnabled || opening}
        onPress={() => void open()}
        className={`flex-row items-center gap-3 px-4 py-3 ${data.botEnabled ? "" : "opacity-50"}`}
      >
        <UserFace link={false} user={data.bot} size="md" />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text numberOfLines={1} className="shrink font-black text-ink">
              {t("bot.talk")}
            </Text>
            <BotMark />
          </View>
          <Text numberOfLines={1} className="text-sm font-bold text-ink-soft">
            {t("bot.talkLead")}
          </Text>
        </View>
        <ChevronRight size={20} color={colors["ink-faint"]} />
      </Pressable>
      {!data.botEnabled && (
        <SwitchRow
          testID="bot-enabled"
          label={t("bot.enabled")}
          hint={t("bot.enabledHint")}
          value={data.botEnabled}
          disabled={enable.isPending}
          onChange={(enabled) => enable.mutate(enabled)}
        />
      )}
    </View>
  );
}

/**
 * Adds Tokuly Bot to a group, beside 追加 in the members (as on the web): only
 * where the bot works, the viewer's switch is on and it is not a member yet.
 */
export function InviteBotButton({
  conversationId,
  memberIds,
  onAdded,
}: {
  conversationId: string;
  memberIds: string[];
  onAdded(): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const settings = useAssistSettings();
  const invite = useMutation({
    mutationFn: (botId: string) =>
      asAccount(() =>
        putAnswer(queryClient, conversationId, () =>
          conversationClient().addMembers({ conversationId, userIds: [botId] }),
        ),
      ),
    onSuccess: (answer) => {
      if (answer === undefined) return;
      toast.success(t("bot.invited"));
      onAdded();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
  });
  const bot = settings.data?.bot;
  if (!bot || !settings.data?.botEnabled || memberIds.includes(bot.id)) return null;
  return (
    <Button
      testID="invite-bot"
      size="sm"
      variant="ghost"
      icon={<Bot size={16} color={colors.ink} />}
      loading={invite.isPending}
      onPress={() => invite.mutate(bot.id)}
    >
      {t("bot.invite")}
    </Button>
  );
}
