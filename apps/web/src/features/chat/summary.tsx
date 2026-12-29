import { type chat, errorReason } from "@tokuly/api";
import {
  mayAskAgain,
  offersSummary,
  readSummary,
  SUMMARY_BEGUN,
  type SummaryInHand,
} from "@tokuly/core/chat";
import { dayWithTime } from "@tokuly/core/format";
import { Sparkles } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Spinner } from "#/components/ui/spinner";
import { useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useAssistSettings } from "./ai-settings";
import { assistClient } from "./api";
import { useEnableBot } from "./bot";
import { useChatTimes } from "./text";

/** What was unread when the conversation was opened: after which message, and how many. */
export interface Missed {
  after: bigint;
  count: number;
}

/**
 * The summary of what was missed in a group (`@tokuly/core/chat`): `ask` is there when "unread from
 * here" offers one, and `sheet` is drawn by the screen.
 */
export function useSummary(
  conversation: chat.Conversation,
  missed: Missed | null | undefined,
): { ask?: () => void; sheet: ReactNode } {
  const settings = useAssistSettings();
  const { enable, question } = useEnableBot();
  const [open, setOpen] = useState(false);
  if (!missed || !offersSummary(conversation, settings.data, missed.count)) return { sheet: null };
  return {
    ask: async () => {
      if (settings.data?.botRecipientAgreed || (await enable())) setOpen(true);
    },
    sheet: (
      <>
        <SummarySheet
          open={open}
          onClose={() => setOpen(false)}
          conversationId={conversation.id}
          afterSeq={missed.after}
          agree={enable}
        />
        {question}
      </>
    ),
  };
}

function SummarySheet({
  open,
  onClose,
  ...asked
}: {
  open: boolean;
  onClose(): void;
  conversationId: string;
  afterSeq: bigint;
  /** Asks who may receive what is read, when they have not agreed to it. */
  agree(): Promise<boolean>;
}) {
  const { t } = useTranslation("chat");
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t("bot.summary.title")}
      description={t("bot.summary.lead")}
    >
      <SummaryText {...asked} open={open} onClose={onClose} />
    </Dialog>
  );
}

/** The summary itself: it lives as long as the sheet that shows it. As tall from the start as it gets. */
function SummaryText({
  open,
  onClose,
  conversationId,
  afterSeq,
  agree,
}: Parameters<typeof SummarySheet>[0]) {
  const { t, i18n } = useTranslation("chat");
  const errorWords = useErrorWords();
  const { dayLabel, clock } = useChatTimes();
  const { t: tc } = useTranslation("common");
  const [summary, setSummary] = useState(SUMMARY_BEGUN);
  const [attempt, setAttempt] = useState(0);
  const inHand = useRef<SummaryInHand>(null);
  useEffect(() => {
    if (!open) return;
    setSummary(SUMMARY_BEGUN);
    const reading = readSummary(
      (signal) => assistClient().summarizeUnread({ conversationId, afterSeq }, { signal }),
      setSummary,
    );
    inHand.current = reading;
    return reading.leave;
  }, [open, conversationId, afterSeq, attempt]);

  const again = async () => {
    if (errorReason(summary.error) === "AI_RECIPIENT_NOT_AGREED" && !(await agree())) return;
    setAttempt((count) => count + 1);
  };
  const { state, text, leftOut, beginsAt } = summary;
  const begins = beginsAt?.getTime();
  return (
    <div className="flex h-[min(24rem,50dvh)] flex-col gap-3" data-testid="summary">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-testid="summary-body">
        {begins !== undefined && (
          <p className="mb-2 text-sm text-ink-soft">
            {t("bot.summary.beginsAt", {
              at: dayWithTime(i18n.language, dayLabel(begins), clock(begins)),
            })}
          </p>
        )}
        {leftOut && (
          <p className="mb-2 text-sm text-ink-soft" data-testid="summary-left-out">
            {t("bot.summary.leftOut")}
          </p>
        )}
        <p
          className="whitespace-pre-wrap break-words leading-relaxed"
          aria-busy={state === "writing"}
          data-testid="summary-text"
        >
          {text}
        </p>
      </div>
      <div className="flex min-h-11 items-center gap-3">
        <p
          className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold text-ink-soft"
          role="status"
          data-testid="summary-state"
        >
          {state === "writing" ? (
            <>
              <Spinner className="size-4 shrink-0" />
              {t("bot.summary.writing")}
            </>
          ) : state === "nothing" ? (
            t("bot.summary.nothing")
          ) : state === "stopped" ? (
            t("bot.summary.stopped")
          ) : state === "failed" ? (
            errorWords.message(summary.error, { namespace: "chat" })
          ) : null}
        </p>
        {state === "writing" ? (
          <Button variant="secondary" onClick={() => inHand.current?.stop()}>
            {t("bot.stop")}
          </Button>
        ) : state === "failed" && mayAskAgain(summary.error) ? (
          <Button onClick={() => void again()}>{tc("actions.retry")}</Button>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            {tc("actions.close")}
          </Button>
        )}
      </div>
    </div>
  );
}

/** On "unread from here", over its line: nothing moves when it is there a moment later. */
export function SummaryButton({ onClick }: { onClick(): void }) {
  const { t } = useTranslation("chat");
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("bot.summary.askLong")}
      title={t("bot.summary.askLong")}
      className="pressable absolute top-1/2 right-4 flex h-8 -translate-y-1/2 items-center gap-1 rounded-full border-2 border-line bg-surface px-3 text-xs font-black text-ink after:absolute after:-inset-1.5 hover:bg-surface-2"
      data-testid="summarize-unread"
    >
      <Sparkles className="size-3.5 text-brand" />
      {t("bot.summary.ask")}
    </button>
  );
}
