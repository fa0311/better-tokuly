import { useQuery } from "@tanstack/react-query";
import { type chat, errorReason } from "@tokuly/api";
import { chatKeys, isGroup } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { BOT_INSTRUCTIONS_FIELD_OF_REASON, botInstructionsRule } from "@tokuly/core/chat/rules";
import { Bot } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import * as v from "valibot";
import { Heading } from "#/components/block";
import { confirm } from "#/components/confirm";
import { SentFields, savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { NotRead, notRead, Row, Section, Skeleton } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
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
        leading={<Bot size={20} color={colors.ink} />}
        title={t("bot.instructions.title")}
        note={t("bot.instructions.hint")}
        onPress={() => setOpen(true)}
      />
      <Sheet visible={open} onClose={() => setOpen(false)} testID="bot-instructions">
        {open && <Instructions conversation={conversation} onDone={() => setOpen(false)} />}
      </Sheet>
    </Section>
  );
}

const readInstructions = async (conversationId: string) =>
  (await assistClient().getBotInstructions({ conversationId })).instructions;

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
    queryFn: () => readInstructions(conversationId),
    // What is written over is what was read when this opened: read anew each time, and not under
    // the person's hands. The server refuses to write over anything newer.
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
  });
  const unread = notRead(query) ? query : notRead(settings) ? settings : undefined;
  const head = (
    <>
      <Heading centered>{t("bot.instructions.title")}</Heading>
      <Text className="text-sm leading-5 text-ink-soft">{t("bot.instructions.lead")}</Text>
    </>
  );
  if (!unread && query.data && settings.data)
    return (
      <InstructionsForm
        head={head}
        conversation={conversation}
        read={query.data}
        allowed={settings.data.messageUseAnswered && settings.data.allowMessageUse}
        onDone={onDone}
      />
    );
  return (
    <FormScrollView contentContainerClassName="gap-3 px-3 pt-2 pb-1">
      {head}
      {unread && (
        <NotRead
          query={unread}
          namespace="chat"
          compact
          loading={<Skeleton className="h-56 w-full" />}
        />
      )}
    </FormScrollView>
  );
}

function InstructionsForm({
  head,
  conversation,
  read,
  allowed,
  onDone,
}: {
  /** What stands over the fields. */
  head: ReactNode;
  conversation: chat.Conversation;
  read: chat.BotInstructions;
  /** The person said yes to an AI reading what they write. */
  allowed: boolean;
  onDone(): void;
}) {
  const { t } = useTranslation("chat");
  const conversationId = conversation.id;
  // What the person has seen, and writes over.
  const [base, setBase] = useState(read);
  const needsConsent = isGroup(conversation) && !allowed;
  // Asked once here, it stays as the answered switch in the room of the question: nothing moves
  // under the person's finger.
  const [asked] = useState(needsConsent);
  const [room, setRoom] = useState<number>();
  const form = useAppForm({
    defaultValues: { text: read.text },
    onSubmit: async ({ value, formApi }) => {
      const text = v.parse(botInstructionsRule, value.text);
      let over = base;
      for (;;) {
        try {
          const { revision } = over;
          const answer = await asAccount(() =>
            assistClient().setBotInstructions({ conversationId, text, revision }),
          );
          if (!answer) return;
          say(CHAT_ANSWERS, "bot.instructions.saved");
          if (savedWhole(formApi, value)) return onDone();
          if (answer.instructions) setBase(answer.instructions);
          return;
        } catch (refusal) {
          // Somebody else saved meanwhile: theirs is shown, and the person decides.
          const theirs =
            errorReason(refusal) === "BOT_INSTRUCTIONS_CHANGED"
              ? await readInstructions(conversationId).catch(() => undefined)
              : undefined;
          if (!theirs) {
            showRefusal(formApi, refusal, BOT_INSTRUCTIONS_FIELD_OF_REASON, "chat");
            return;
          }
          setBase(theirs);
          over = theirs;
          const replace = await confirm({
            title: t("bot.instructions.changed.title"),
            description: theirs.text || t("bot.instructions.changed.none"),
            confirmLabel: t("bot.instructions.changed.replace"),
          });
          if (!replace) return;
        }
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <FormScrollView
      contentContainerClassName="gap-3 px-3 pt-2 pb-1"
      footer={
        <form.AppForm>
          <form.SubmitButton testID="bot-instructions-save" block disabled={needsConsent}>
            {t("common:actions.save")}
          </form.SubmitButton>
        </form.AppForm>
      }
    >
      {head}
      <SentFields sending={submitting}>
        <form.AppField name="text" validators={{ onChange: botInstructionsRule }}>
          {(field) => (
            <field.TextField
              live
              namespace="chat"
              testID="bot-instructions-text"
              label={t("bot.instructions.label")}
              hint={t("bot.instructions.limits")}
              placeholder={t("bot.instructions.placeholder")}
              multiline
            />
          )}
        </form.AppField>
      </SentFields>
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
    </FormScrollView>
  );
}
