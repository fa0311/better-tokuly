import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { aiMessageUseAnswer, asksAiMessageUse, putAnswer } from "@tokuly/core/chat";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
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
 * 「AI に自分のメッセージを使ってもいい」: whether the people one talks with may have an AI read
 * one's messages. A question until it is answered, a switch from then on. In the AI settings and
 * the privacy settings; stored by the chat domain.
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
        <Button size="sm" disabled={answer.isPending} onClick={() => answer.mutate(true)}>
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
 * Over the top of the timeline, once per conversation: an AI was used here and the viewer's
 * messages were left out, because they never said whether it may read them. Says so, and asks. It
 * can arrive while they read, so it lies over the messages and moves none of them.
 */
export function AiLeftOutBanner({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const settings = useAssistSettings();
  const answer = useAnswer();
  const putOff = useMutation({
    mutationFn: () =>
      putAnswer(queryClient, conversation.id, () =>
        assistClient().putOffAiMessageQuestion({ conversationId: conversation.id }),
      ),
    onError: (error) => toast.error(errorMessage(error)),
  });
  if (!asksAiMessageUse(conversation, settings.data)) return null;
  const busy = answer.isPending || putOff.isPending;
  return (
    <section
      className="sticker absolute inset-x-3 top-2 z-10 flex flex-col gap-2 rounded-2xl bg-sky px-4 py-3 text-[#17122b]"
      aria-label={t("aiConsent.leftOut")}
      data-testid="ai-left-out"
    >
      <p className="font-black">{t("aiConsent.leftOut")}</p>
      <p className="text-sm">{t("aiConsent.question")}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={() => answer.mutate(true)}>
          {t("aiConsent.yes")}
        </Button>
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => answer.mutate(false)}>
          {t("aiConsent.no")}
        </Button>
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => putOff.mutate()}>
          {t("aiConsent.notNow")}
        </Button>
      </div>
    </section>
  );
}
