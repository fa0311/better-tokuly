import { useQuery } from "@tanstack/react-query";
import { type chat, errorReason } from "@tokuly/api";
import { chatKeys, isGroup } from "@tokuly/core/chat";
import { botInstructionsRule } from "@tokuly/core/chat/rules";
import { Bot } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import * as v from "valibot";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { NotRead, notRead, Row, Section, Skeleton } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { AiMessageConsentSwitch } from "./ai-consent-switch";
import { assistClient, useAssistSettings } from "./ai-settings";

/**
 * 「Tokuly Bot への指示」 in a conversation's info, where the bot is a member, as on the web: what the
 * members ask of it there, seen and changed by all of them.
 */
export function BotInstructionsSection({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  if (!conversation.botMember) return null;
  return (
    <Section>
      <Row
        testID="info-bot-instructions"
        icon={<Bot size={20} color={colors.ink} />}
        label={t("bot.instructions.title")}
        hint={t("bot.instructions.hint")}
        onPress={() => setOpen(true)}
      />
      <Sheet visible={open} onClose={() => setOpen(false)} testID="bot-instructions">
        {open && <Instructions conversation={conversation} onDone={() => setOpen(false)} />}
      </Sheet>
    </Section>
  );
}

function Instructions({
  conversation,
  onDone,
}: {
  conversation: chat.Conversation;
  onDone(): void;
}) {
  const { t } = useTranslation("chat");
  const conversationId = conversation.id;
  const settings = useAssistSettings();
  const query = useQuery({
    queryKey: chatKeys.botInstructions(conversationId),
    queryFn: async () => (await assistClient().getBotInstructions({ conversationId })).instructions,
    // What is written over is what was read when this opened: read anew each time, and not under
    // the person's hands. The server refuses to write over anything newer.
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
  });
  const unread = notRead(query) ? query : notRead(settings) ? settings : undefined;
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-3 px-3 pt-2 pb-1"
    >
      <Text accessibilityRole="header" className="text-center text-lg font-black text-ink">
        {t("bot.instructions.title")}
      </Text>
      <Text className="text-sm leading-5 text-ink-soft">{t("bot.instructions.lead")}</Text>
      {unread ? (
        <NotRead
          query={unread}
          namespace="chat"
          compact
          loading={<Skeleton className="h-56 w-full" />}
        />
      ) : (
        query.data &&
        settings.data && (
          <InstructionsForm
            conversation={conversation}
            read={query.data}
            allowed={settings.data.messageUseAnswered && settings.data.allowMessageUse}
            onDone={onDone}
          />
        )
      )}
    </ScrollView>
  );
}

function InstructionsForm({
  conversation,
  read,
  allowed,
  onDone,
}: {
  conversation: chat.Conversation;
  read: chat.BotInstructions;
  /** The person said yes to an AI reading what they write. */
  allowed: boolean;
  onDone(): void;
}) {
  const { t } = useTranslation("chat");
  const [text, setText] = useState(read.text);
  // What the person has seen, and writes over.
  const [base, setBase] = useState(read);
  const [refused, setRefused] = useState<string>();
  const needsConsent = isGroup(conversation) && !allowed;
  // Asked once here, it stays as the answered switch in the room of the question: nothing moves
  // under the person's finger.
  const [asked] = useState(needsConsent);
  const [room, setRoom] = useState<number>();
  const checked = v.safeParse(botInstructionsRule, text);
  const refuse = (error: unknown) => setRefused(errorMessage(error, { namespace: "chat" }));
  const save = useWrite({
    scope: `bot-instructions:${conversation.id}`,
    namespace: "chat",
    send: (_, { written, over }: { written: string; over: chat.BotInstructions }) =>
      assistClient().setBotInstructions({
        conversationId: conversation.id,
        text: written,
        revision: over.revision,
      }),
    done: () => {
      toast.success(t("bot.instructions.saved"));
      onDone();
    },
    failed: (error, { written }) => {
      // Not waited for: the write that was refused is over before the next one begins.
      if (errorReason(error) === "BOT_INSTRUCTIONS_CHANGED") void decide(error, written);
      else refuse(error);
    },
    once: true,
  });
  /** Somebody else saved meanwhile: theirs is shown, and the person decides. */
  const decide = async (error: unknown, written: string) => {
    const now = await assistClient()
      .getBotInstructions({ conversationId: conversation.id })
      .catch(() => undefined);
    const over = now?.instructions;
    if (!over) return refuse(error);
    setBase(over);
    const replace = await confirm({
      title: t("bot.instructions.changed.title"),
      description: over.text || t("bot.instructions.changed.none"),
      confirmLabel: t("bot.instructions.changed.replace"),
    });
    if (replace) save.write({ written, over });
  };
  return (
    <>
      <TextField
        testID="bot-instructions-text"
        label={t("bot.instructions.label")}
        hint={t("bot.instructions.limits")}
        placeholder={t("bot.instructions.placeholder")}
        error={checked.success ? refused : t("errors:BOT_INSTRUCTIONS_TOO_LONG")}
        multiline
        value={text}
        onChangeText={(next) => {
          setText(next);
          setRefused(undefined);
        }}
      />
      {asked && (
        <View
          className="rounded-2xl bg-surface-2 pt-3"
          style={{ minHeight: room }}
          onLayout={(event) => needsConsent && setRoom(event.nativeEvent.layout.height)}
        >
          <Text className="px-4 text-sm font-bold text-ink">
            {t("bot.instructions.consentFirst")}
          </Text>
          <AiMessageConsentSwitch />
        </View>
      )}
      <Button
        testID="bot-instructions-save"
        block
        loading={save.isPending}
        disabled={!checked.success || needsConsent}
        onPress={() => checked.success && save.write({ written: checked.output, over: base })}
      >
        {t("common:actions.save")}
      </Button>
    </>
  );
}
