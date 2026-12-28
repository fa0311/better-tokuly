import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { chat, common } from "@tokuly/api";
import {
  botAgreementPoints,
  botHint,
  chatKeys,
  enableBot,
  putAnswer,
  storeAnswer,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { shownName } from "@tokuly/core/hosts";
import { router } from "expo-router";
import { Bot, ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { BotMark, UserFace } from "#/components/identity";
import { toast } from "#/components/toast";
import { currentAccount, isActive } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { assistClient, useAssistSettings, useAssistSettingsChange } from "./ai-settings";
import { conversationClient } from "./data";

/**
 * Tokuly Bot, the AI account of the server: it answers in its direct
 * conversation, and in a group when mentioned (`@tokuly_bot`). The server
 * names it in the assistant settings (`bot`, unset where it does not work);
 * every bot account carries the bot mark (`UserSummary.bot`, `#/components/identity`).
 */

/** Switches the bot on for the account, asking first who may receive what they ask it (`enableBot`). */
export function useEnableBot(said?: () => void) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  return useAssistSettingsChange((_: undefined) => {
    // The question may be answered after another account took over: nothing is then sent.
    const account = currentAccount();
    const mine = () => account !== null && isActive(account);
    return enableBot(
      {
        read: async () => {
          if (!mine()) return undefined;
          const { settings } = await assistClient().getAssistSettings({});
          if (!mine()) return undefined;
          queryClient.setQueryData(chatKeys.assistSettings, settings);
          return settings;
        },
        ask: async (recipient) => {
          const yes = await confirm({
            title: t("bot.consent.title"),
            description: t("bot.consent.lead", { recipient: shownName(recipient.name) }),
            points: botAgreementPoints(recipient).map((key) => t(key)),
            confirmLabel: t("bot.consent.agree"),
          });
          return yes && mine();
        },
      },
      async (request) => (mine() ? assistClient().setBotEnabled(request) : undefined),
    );
  }, said);
}

/** Ends an answer the person asked for; what was written stays. A failure is a toast. */
export function useStopAnswer() {
  const queryClient = useQueryClient();
  return async (message: chat.Message): Promise<boolean> => {
    try {
      const answer = await asAccount(() =>
        storeAnswer(queryClient, message.conversationId, () =>
          assistClient().stopBotAnswer({ messageId: message.id }),
        ),
      );
      return answer !== undefined;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
      return false;
    }
  };
}

/**
 * Opens the account's conversation with the bot, once it agreed to who receives what it writes
 * there: `go` gets its ID, once it is in the cache (enough to draw the screen at once; marked old,
 * so that opening it still asks for the rest).
 */
export function useOpenBot(
  settings: chat.AssistSettings | undefined,
  go: (conversationId: string) => void,
) {
  const queryClient = useQueryClient();
  const enable = useEnableBot();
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
  return {
    open: () => {
      // With no recipient there is nothing to agree to: opening it says why.
      if (!settings?.recipient || settings.botRecipientAgreed) return opening.mutate();
      enable.mutate(undefined, { onSuccess: (agreed) => agreed && opening.mutate() });
    },
    opening: opening.isPending || enable.isPending,
  };
}

/**
 * Above the composer of the bot's conversation while it will not answer (the account's switch is
 * off, or it did not agree to who receives it): why, and the way to change it.
 */
export function BotOffBanner({ peer }: { peer?: common.UserSummary }) {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const enable = useEnableBot(() => say(CHAT_ANSWERS, "bot.turnedOn"));
  const data = settings.data;
  if (!data?.bot || peer?.id !== data.bot.id) return null;
  const off = !data.botEnabled;
  // Without a recipient the bot itself says what to do.
  if (!off && (!data.recipient || data.botRecipientAgreed)) return null;
  return (
    <View
      testID="bot-off"
      className="mx-3 mb-2 flex-row items-center gap-3 rounded-2xl bg-sky px-4 py-3"
    >
      <View className="min-w-0 flex-1">
        <Text className="font-black text-[#17122b]">
          {t(off ? "bot.offTitle" : "bot.notAgreedTitle")}
        </Text>
        <Text className="text-sm text-[#17122b]">
          {t(off ? "bot.offBody" : "bot.notAgreedBody")}
        </Text>
      </View>
      <Button
        testID="bot-off-turn-on"
        size="sm"
        loading={enable.isPending}
        onPress={() => enable.mutate(undefined)}
      >
        {t(off ? "bot.turnOn" : "bot.confirm")}
      </Button>
    </View>
  );
}

const MENTION_HINTS = {
  botOff: "bot.mentionOff",
  assistOff: "bot.mentionAssistOff",
  notAgreed: "bot.mentionNotAgreed",
} as const;

/**
 * Shown only to the writer, in a group, while what they type mentions the bot
 * but it will not answer them (`botHint`): their switch or their AI assistant
 * is off, or they did not agree to who receives it. Never part of the conversation.
 */
export function BotMentionHint({ text }: { text: string }) {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const enable = useEnableBot(() => say(CHAT_ANSWERS, "bot.turnedOn"));
  const hint = botHint(settings.data, text);
  if (!hint) return null;
  return (
    <View
      testID="bot-mention-hint"
      className="flex-row items-center gap-2 rounded-2xl bg-sky px-3 py-2"
    >
      <Text className="min-w-0 flex-1 text-xs font-bold text-[#17122b]">
        {t(MENTION_HINTS[hint])}
      </Text>
      {hint !== "assistOff" ? (
        <Pressable
          testID="bot-mention-turn-on"
          accessibilityRole="button"
          disabled={enable.isPending}
          onPress={() => enable.mutate(undefined)}
        >
          <Text className="text-xs font-black text-[#17122b] underline">
            {t(hint === "botOff" ? "bot.turnOn" : "bot.confirm")}
          </Text>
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
 * with the bot, or offers the switch while it is off.
 * Nothing where the bot does not work.
 */
export function TalkToBotCard() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const settings = useAssistSettings();
  const bot = useOpenBot(settings.data, (id) =>
    router.replace({ pathname: "/chat/[id]", params: { id } }),
  );
  const enable = useEnableBot();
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
          onChange={() => enable.mutate(undefined)}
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
      say(CHAT_ANSWERS, "bot.invited");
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
