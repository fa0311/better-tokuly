import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { botHint, chatKeys, putAnswer } from "@tokuly/core/chat";
import { router } from "expo-router";
import { Bot, ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { BotMark, UserFace } from "#/components/identity";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { assistClient, useAssistSettings, useAssistSettingsChange } from "./ai-settings";
import { conversationClient } from "./data";

/**
 * Tokuly Bot, the AI account of the server: it answers in its direct
 * conversation, and in a group when mentioned (`@tokuly_bot`). The server
 * names it in the assistant settings (`bot`, unset where it does not work);
 * every bot account carries the bot mark (`UserSummary.bot`, `#/components/identity`).
 */

/**
 * Opens the account's conversation with the bot: `go` gets its ID, once it is in the cache (enough
 * to draw the screen at once; marked old, so that opening it still asks for the rest).
 */
export function useOpenBot(go: (conversationId: string) => void) {
  const queryClient = useQueryClient();
  const opening = useMutation({
    mutationFn: () => asAccount(() => assistClient().openBotConversation({})),
    onSuccess: (answer) => {
      const conversation = answer?.conversation;
      if (!conversation) return;
      queryClient.setQueryData(chatKeys.conversation(conversation.id), conversation, {
        updatedAt: 0,
      });
      go(conversation.id);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
  });
  return { open: () => opening.mutate(), opening: opening.isPending };
}

/** Above the composer of the bot's conversation while the account's switch is off: why it stays silent, and the switch. */
export function BotOffBanner({ peer }: { peer?: common.UserSummary }) {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const enable = useAssistSettingsChange(
    () => assistClient().setBotEnabled({ enabled: true }),
    t("bot.turnedOn"),
  );
  const data = settings.data;
  if (!data?.bot || peer?.id !== data.bot.id || data.botEnabled) return null;
  return (
    <View
      testID="bot-off"
      className="mx-3 mb-2 flex-row items-center gap-3 rounded-2xl bg-sky px-4 py-3"
    >
      <View className="min-w-0 flex-1">
        <Text className="font-black text-[#17122b]">{t("bot.offTitle")}</Text>
        <Text className="text-sm text-[#17122b]">{t("bot.offBody")}</Text>
      </View>
      <Button
        testID="bot-off-turn-on"
        size="sm"
        loading={enable.isPending}
        onPress={() => enable.mutate(undefined)}
      >
        {t("bot.turnOn")}
      </Button>
    </View>
  );
}

/**
 * Shown only to the writer, in a group, while what they type mentions the bot
 * but it will not answer them (`botHint`): their switch or their AI assistant
 * is off. Never part of the conversation.
 */
export function BotMentionHint({ text }: { text: string }) {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const enable = useAssistSettingsChange(
    () => assistClient().setBotEnabled({ enabled: true }),
    t("bot.turnedOn"),
  );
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
      {hint === "botOff" ? (
        <Pressable
          testID="bot-mention-turn-on"
          accessibilityRole="button"
          disabled={enable.isPending}
          onPress={() => enable.mutate(undefined)}
        >
          <Text className="text-xs font-black text-[#17122b] underline">{t("bot.turnOn")}</Text>
        </Pressable>
      ) : (
        <Pressable
          testID="bot-mention-settings"
          accessibilityRole="link"
          onPress={() => router.push("/settings/chat-ai")}
        >
          <Text className="text-xs font-black text-[#17122b] underline">
            {t("bot.openAiSettings")}
          </Text>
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
  const settings = useAssistSettings();
  const bot = useOpenBot((id) => router.replace({ pathname: "/chat/[id]", params: { id } }));
  const enable = useAssistSettingsChange((enabled: boolean) =>
    assistClient().setBotEnabled({ enabled }),
  );
  const data = settings.data;
  if (!data?.bot) return null;

  return (
    <View className="mx-4 my-2 overflow-hidden rounded-2xl border-2 border-ink bg-surface">
      <Pressable
        testID="talk-to-bot"
        accessibilityRole="button"
        disabled={!data.botEnabled || bot.opening}
        onPress={bot.open}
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
