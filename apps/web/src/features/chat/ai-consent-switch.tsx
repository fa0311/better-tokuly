import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { aiMessageUseAnswer, asksAiMessageUse, putAnswer } from "@tokuly/core/chat";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";
import { useAssistSettings, useAssistSettingsChange } from "./ai-settings";
import { assistClient } from "./api";
import { errorMessage } from "./errors";

/** Gives the person's answer to whether others may have an AI read their messages. */
const useAnswer = () =>
  useAssistSettingsChange((allow: boolean) =>
    assistClient().setAiMessageConsent(aiMessageUseAnswer(allow)),
  );

/**
 * 「AI に自分のメッセージなどを使ってもいい」: whether the people one talks with may have an AI read
 * one's messages. A question until it is answered, a switch from then on. In the AI settings and
 * the privacy settings; stored by the chat domain.
 */
export function AiMessageConsentSwitch() {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const answer = useAnswer();
  const data = settings.data;
  if (notRead(settings) || !data)
    return <NotRead query={settings} namespace="chat" loading={<Held />} compact />;
  if (data.messageUseAnswered)
    return (
      <SwitchRow
        label={t("aiConsent.label")}
        hint={t("aiConsent.hint")}
        checked={data.allowMessageUse}
        disabled={answer.isPending}
        onChange={(allow) => answer.mutate(allow)}
      />
    );
  return (
    <section
      className="flex flex-col gap-2 px-3 py-3"
      aria-label={t("aiConsent.label")}
      data-testid="ai-message-use"
    >
      <p className="font-bold">{t("aiConsent.label")}</p>
      <p className="text-sm text-ink-soft">{t("aiConsent.question")}</p>
      <p className="text-sm font-bold text-ink-soft">{t("aiConsent.unanswered")}</p>
      <div className="flex gap-2">
        {/* Two answers of one look: the question leans to neither. */}
        <Button
          size="sm"
          variant="secondary"
          disabled={answer.isPending}
          onClick={() => answer.mutate(true)}
        >
          {t("aiConsent.yes")}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={answer.isPending}
          onClick={() => answer.mutate(false)}
        >
          {t("aiConsent.no")}
        </Button>
      </div>
    </section>
  );
}

/**
 * Once per conversation: an AI was used here and the viewer's messages were left out, because they
 * never said whether it may read them. One line over the top of the timeline says so and opens the
 * question. It can arrive while they read: it lies over the list, moves nothing, and is no taller
 * than the day the list begins with, so that no message of a short conversation is under it.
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
  const answer = useAnswer();
  const putOff = useMutation({
    mutationFn: () =>
      putAnswer(queryClient, conversation.id, () =>
        assistClient().putOffAiMessageQuestion({ conversationId: conversation.id }),
      ),
    onSuccess: close,
    onError: (error) => toast.error(errorMessage(error)),
  });
  const busy = answer.isPending || putOff.isPending;
  const choice = (label: string, onClick: () => void) => (
    <Button variant="secondary" disabled={busy} onClick={onClick}>
      {label}
    </Button>
  );
  return (
    <>
      {asksAiMessageUse(conversation, settings.data) && (
        <button
          type="button"
          style={{ top: 4 + room }}
          className="absolute inset-x-3 z-10 flex h-11 items-center gap-2 rounded-full border-2 border-line bg-sky px-4 text-left text-sm font-black text-[#17122b]"
          onClick={() => setOpen(true)}
          data-testid="ai-left-out"
        >
          <span className="min-w-0 flex-1 truncate">{t("aiConsent.leftOutShort")}</span>
          <ChevronRight className="size-4 shrink-0" />
        </button>
      )}
      <Dialog
        open={open}
        onOpenChange={setOpen}
        dismissible={!busy}
        title={t("aiConsent.leftOut")}
        footer={
          <>
            {choice(t("aiConsent.yes"), () => answer.mutate(true, { onSuccess: close }))}
            {choice(t("aiConsent.no"), () => answer.mutate(false, { onSuccess: close }))}
            {choice(t("aiConsent.notNow"), () => putOff.mutate())}
          </>
        }
      >
        <p className="text-sm text-ink-soft" data-testid="ai-left-out-question">
          {t("aiConsent.question")}
        </p>
      </Dialog>
    </>
  );
}
