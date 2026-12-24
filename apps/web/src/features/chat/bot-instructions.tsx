import { useQuery } from "@tanstack/react-query";
import { type chat, errorReason } from "@tokuly/api";
import { isGroup } from "@tokuly/core/chat";
import { BOT_INSTRUCTIONS_MAX, botInstructionsRule } from "@tokuly/core/chat/rules";
import { Bot, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { AiMessageConsentSwitch } from "./ai-consent-switch";
import { useAssistSettings } from "./ai-settings";
import { assistClient, chatKeys } from "./api";
import { errorMessage } from "./errors";

/** Which field a refusal of the server belongs under. */
const FIELD_OF_REASON = { BOT_INSTRUCTIONS_TOO_LONG: "text" } as const;

/**
 * 「Tokuly Bot への指示」 in a conversation's info, where the bot is a member: what the members ask
 * of it there, seen and changed by all of them.
 */
export function BotInstructionsRow({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const [open, setOpen] = useState(false);
  if (!conversation.botMember) return null;
  return (
    <section className="-mx-3">
      <button
        type="button"
        data-testid="bot-instructions"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left hover:bg-surface-2"
      >
        <Bot className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{t("bot.instructions.title")}</span>
          <span className="block text-sm text-ink-soft">{t("bot.instructions.hint")}</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-ink-soft" />
      </button>
      {open && <InstructionsDialog conversation={conversation} onClose={() => setOpen(false)} />}
    </section>
  );
}

function InstructionsDialog({
  conversation,
  onClose,
}: {
  conversation: chat.Conversation;
  onClose(): void;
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
  const read = query.data;
  // Somebody else saved meanwhile: theirs, shown over what the person wrote, who then decides.
  const [newer, setNewer] = useState<chat.BotInstructions>();
  const [deciding, setDeciding] = useState(false);
  const revision = (newer ?? read)?.revision ?? 0n;

  const form = useAppForm({
    defaultValues: { text: read?.text ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const text = v.parse(botInstructionsRule, value.text);
        await assistClient().setBotInstructions({ conversationId, text, revision });
        toast.success(t("bot.instructions.saved"));
        onClose();
      } catch (refusal) {
        if (errorReason(refusal) === "BOT_INSTRUCTIONS_CHANGED") {
          const now = await assistClient()
            .getBotInstructions({ conversationId })
            .catch(() => undefined);
          if (now?.instructions) {
            setNewer(now.instructions);
            setDeciding(true);
            return;
          }
        }
        showRefusal(formApi, refusal, FIELD_OF_REASON, "chat");
      }
    },
  });

  const allowed = settings.data?.messageUseAnswered && settings.data.allowMessageUse;
  const needsConsent = isGroup(conversation) && settings.data !== undefined && !allowed;
  // Asked once here, it stays as the answered switch in the room of the question: the dialog keeps
  // its size under the person's finger.
  const [asked, setAsked] = useState(false);
  if (needsConsent && !asked) setAsked(true);
  const question = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<number>();
  useLayoutEffect(() => {
    if (needsConsent && question.current) setRoom(question.current.offsetHeight);
  });
  const ready = read !== undefined && settings.data !== undefined;
  const failed = query.error ?? settings.error;

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(next) => !next && onClose()}
        title={t("bot.instructions.title")}
        description={t("bot.instructions.lead")}
        submitLabel={t("actions.save")}
        submitProps={{ disabled: !ready || needsConsent }}
      >
        {ready ? (
          <>
            <form.AppField name="text" validators={{ onChange: botInstructionsRule }}>
              {(field) => (
                <field.TextArea
                  live
                  namespace="chat"
                  label={t("bot.instructions.label")}
                  hint={t("bot.instructions.limits")}
                  placeholder={t("bot.instructions.placeholder")}
                  maxLength={BOT_INSTRUCTIONS_MAX}
                  rows={6}
                />
              )}
            </form.AppField>
            {asked && (
              <div ref={question} className="-mx-3" style={{ minHeight: room }}>
                <p className="px-3 text-sm font-bold">{t("bot.instructions.consentFirst")}</p>
                <AiMessageConsentSwitch />
              </div>
            )}
          </>
        ) : failed ? (
          <p role="alert" className="text-sm font-bold text-danger">
            {errorMessage(failed)}
          </p>
        ) : (
          <Skeleton className="h-60 w-full" />
        )}
      </FormDialog>
      <ConfirmDialog
        open={deciding}
        onOpenChange={setDeciding}
        title={t("bot.instructions.changed.title")}
        confirmLabel={t("bot.instructions.changed.replace")}
        onConfirm={() => {
          setDeciding(false);
          void form.handleSubmit();
        }}
      >
        <p data-testid="bot-instructions-now" className="break-words whitespace-pre-wrap">
          {newer?.text || t("bot.instructions.changed.none")}
        </p>
      </ConfirmDialog>
    </form.AppForm>
  );
}
