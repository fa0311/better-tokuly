import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { agreementPoints, isNotAgreed, REWRITE_TONES } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { shownName } from "@tokuly/core/hosts";
import { Languages, Sparkles, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ComposerAdd, ComposerField } from "#/components/message";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { MenuAt } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/cn";
import { explain, say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { assistClient } from "./api";
import { answerQuestion, resendAgreed, sendAgreed, useAssist } from "./assist-agreement";
import { errorMessage } from "./errors";

/**
 * The AI writing assistant: rewrite the draft in another tone, suggest
 * replies, translate a message. Every use sends text to an outside AI
 * service, so nothing is sent before the person has been told which one and
 * agreed (once per account and recipient in this browser;
 * `./assist-agreement`), and never without them asking for it.
 */

/**
 * A request whose answer has a place of its own on screen (`show`): the
 * place goes again when nothing was sent for want of an agreement.
 */
async function shownWhile<T>(show: (on: boolean) => void, request: () => Promise<T>): Promise<T> {
  show(true);
  try {
    return await request();
  } catch (error) {
    if (isNotAgreed(error)) show(false);
    throw error;
  }
}

/** Closes the place of an answer that was not asked for again: its recipient was not agreed to. */
function useCloseNotAgreed(error: unknown, close: () => void): boolean {
  const notAgreed = isNotAgreed(error);
  useEffect(() => {
    if (notAgreed) close();
  }, [notAgreed]);
  return notAgreed;
}

/** The question what the assistant sends where. Render once per screen that offers it. */
export function AssistConsent() {
  const { t } = useTranslation("chat");
  const question = useAssist((state) => state.question);
  // Left without an answer: no. That includes one asked after its own screen had gone.
  useEffect(() => {
    answerQuestion(false);
    return () => answerQuestion(false);
  }, []);
  return (
    <ConfirmDialog
      open={question !== null}
      onOpenChange={(open) => !open && answerQuestion(false)}
      title={t("assist.consent.title")}
      description={t("assist.consent.lead", {
        recipient: shownName(question?.recipient.name ?? ""),
      })}
      confirmLabel={t("assist.consent.agree")}
      onConfirm={() => answerQuestion(true)}
    >
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink-soft">
        {question && agreementPoints(question.recipient).map((key) => <li key={key}>{t(key)}</li>)}
      </ul>
    </ConfirmDialog>
  );
}

// ───────────────────────────── Translate ─────────────────────────────

function showTranslation(messageId: string, on: boolean): void {
  useAssist.setState((state) => {
    const { [messageId]: _hidden, ...translated } = state.translated;
    return { translated: on ? { ...translated, [messageId]: true } : translated };
  });
}

const translationQuery = (message: chat.Message, language: string) => ({
  queryKey: ["chat", "translation", message.id, language, message.text],
  staleTime: Number.POSITIVE_INFINITY,
  retry: false,
});

const translate =
  (message: chat.Message, targetLanguage: string) => (agreedRecipient: chat.AssistRecipient) =>
    assistClient().translateMessage({ messageId: message.id, targetLanguage, agreedRecipient });

/** Shows (or hides again) the translation of a message. */
export function useToggleTranslation(): (message: chat.Message) => void {
  const queryClient = useQueryClient();
  const { i18n } = useTranslation("chat");
  const isShown = (id: string) => Boolean(useAssist.getState().translated[id]);
  return (message) => {
    if (isShown(message.id)) {
      showTranslation(message.id, false);
      return;
    }
    sendAgreed(queryClient, (agreed) =>
      shownWhile(
        (on) => showTranslation(message.id, on),
        () =>
          queryClient.fetchQuery({
            ...translationQuery(message, i18n.language),
            queryFn: () => translate(message, i18n.language)(agreed),
          }),
      ),
    ).catch((error) => {
      // A translation on screen says itself what went wrong with it.
      if (!isShown(message.id)) toast.error(errorMessage(error));
    });
  };
}

export function useIsTranslated(messageId: string): boolean {
  return useAssist((state) => Boolean(state.translated[messageId]));
}

/**
 * The translation of a message, under its bubble, once the person asked for
 * it. The message goes out again by itself when it was edited, or comes back
 * on screen after a while: only to a recipient the person agreed to, else
 * the translation goes and the next tap asks.
 */
export function TranslationBlock({
  message,
  tone,
}: {
  message: chat.Message;
  tone: "own" | "other";
}) {
  const { t, i18n } = useTranslation("chat");
  const queryClient = useQueryClient();
  const shown = useIsTranslated(message.id);
  const translation = useQuery({
    ...translationQuery(message, i18n.language),
    queryFn: () => resendAgreed(queryClient, translate(message, i18n.language)),
    enabled: shown,
  });
  const hide = () => showTranslation(message.id, false);
  const notAgreed = useCloseNotAgreed(translation.error, hide);
  if (!shown || notAgreed) return null;
  return (
    <div
      className={cn(
        "mt-1 max-w-full rounded-2xl border-2 border-dashed px-3 py-2 text-sm",
        tone === "own" ? "self-end" : "self-start",
        "border-line bg-surface text-ink",
      )}
      data-testid="translation"
    >
      <p className="mb-0.5 flex items-center gap-1 text-[11px] font-black text-brand">
        <Languages className="size-3.5" />
        {translation.data?.sourceLanguage
          ? t("assist.translatedFrom", {
              language: languageName(translation.data.sourceLanguage, i18n.language),
            })
          : t("assist.translation")}
        <button
          type="button"
          aria-label={t("assist.hideTranslation")}
          onClick={hide}
          className="ml-auto grid size-5 place-items-center rounded-full text-ink-faint hover:bg-surface-2"
        >
          <X className="size-3.5" />
        </button>
      </p>
      {notRead(translation) ? (
        <NotRead
          query={translation}
          namespace="chat"
          loading={<Spinner className="size-4 text-ink-faint" />}
          compact
        />
      ) : (
        <p className="whitespace-pre-wrap break-words">{translation.data.text}</p>
      )}
    </div>
  );
}

function languageName(tag: string, displayIn: string): string {
  try {
    return new Intl.DisplayNames([displayIn], { type: "language" }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

// ───────────────────────────── Rewrite and suggest ─────────────────────────────

/** Opens the reply ideas asked for at `askedAt`; undefined closes them. */
function showSuggestions(conversationId: string, askedAt: string | undefined): void {
  useAssist.setState((state) => {
    const { [conversationId]: _closed, ...suggesting } = state.suggesting;
    return {
      suggesting: askedAt === undefined ? suggesting : { ...suggesting, [conversationId]: askedAt },
    };
  });
}

const suggestionsQuery = (conversationId: string, askedAt: string | undefined) => ({
  queryKey: ["chat", "suggestions", conversationId, askedAt],
  staleTime: Number.POSITIVE_INFINITY,
  retry: false,
});

const suggestReplies = (conversationId: string) => (agreedRecipient: chat.AssistRecipient) =>
  assistClient().suggestReplies({ conversationId, agreedRecipient });

/**
 * The AI assistant of a composer: what it adds to 「＋」 (rewriting what is typed in a chosen tone, or
 * asking for reply ideas while nothing is typed yet), and the menu of the tones.
 */
export function useAssistant({
  conversationId,
  field,
  lastSeq,
  suggests,
  refused,
}: {
  conversationId: string;
  field: ComposerField;
  lastSeq: bigint;
  /** Reply ideas can be asked for here: the AI is given what the others wrote. */
  suggests: boolean;
  /** Why it cannot be used now: it stays where it is, dimmed, and says so when it is pressed. */
  refused?: string;
}): { add: ComposerAdd; busy: boolean; node: ReactNode } {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const now = useRef(field);
  useEffect(() => {
    now.current = field;
  });
  const text = field.text.trim();
  const put = (words: string) => now.current.replace({ text: words, caret: words.length });

  const rewrite = (tone: chat.RewriteTone) => {
    const original = field.text;
    setBusy(true);
    sendAgreed(queryClient, (agreedRecipient) =>
      assistClient().rewriteDraft({ text, tone, agreedRecipient }),
    )
      .then((response) => {
        if (!response) return;
        put(response.text);
        // The assistant's version replaces the draft; the toast offers the way back.
        say(CHAT_ANSWERS, "assist.rewritten", {}, { step: () => put(original) });
      })
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setBusy(false));
  };
  const suggest = () => {
    const askedAt = String(lastSeq);
    sendAgreed(queryClient, (agreed) =>
      shownWhile(
        (on) => showSuggestions(conversationId, on ? askedAt : undefined),
        () =>
          queryClient.fetchQuery({
            ...suggestionsQuery(conversationId, askedAt),
            queryFn: () => suggestReplies(conversationId)(agreed),
          }),
      ),
    ).catch((error) => {
      // The ideas' own line says what went wrong with them.
      if (useAssist.getState().suggesting[conversationId] === undefined)
        toast.error(errorMessage(error));
    });
  };

  const rewrites = text !== "" || !suggests;
  return {
    add: {
      key: "assist",
      label: rewrites ? t("assist.rewrite") : t("assist.suggest"),
      icon: <Sparkles className="text-brand" />,
      edits: true,
      refused,
      disabled: !refused && (busy || (!text && !suggests)),
      onSelect: () => {
        if (refused) explain(refused);
        else if (rewrites) setChoosing(true);
        else suggest();
      },
    },
    busy,
    node: (
      <MenuAt
        open={choosing}
        onOpenChange={setChoosing}
        anchor={field.input.current}
        align="start"
        title={t("assist.rewrite")}
        actions={REWRITE_TONES.map(({ tone, key }) => ({
          label: t(`assist.tone.${key}`),
          onSelect: () => rewrite(tone),
        }))}
      />
    ),
  };
}

/** Reply ideas above the composer, after the person asked for them. Tapping one puts it in the draft. */
export function SuggestedReplies({
  conversationId,
  onPick,
}: {
  conversationId: string;
  onPick(text: string): void;
}) {
  const { t } = useTranslation("chat");
  const askedAt = useAssist((state) => state.suggesting[conversationId]);
  const queryClient = useQueryClient();
  const close = () => showSuggestions(conversationId, undefined);
  const replies = useQuery({
    ...suggestionsQuery(conversationId, askedAt),
    // Asked again by itself when the conversation is opened after a while.
    queryFn: () => resendAgreed(queryClient, suggestReplies(conversationId)),
    enabled: askedAt !== undefined,
  });
  const notAgreed = useCloseNotAgreed(replies.error, close);
  if (askedAt === undefined || notAgreed) return null;
  const leftOut = replies.data?.messagesLeftOut === true;
  return (
    <div className="px-3 pb-2" data-testid="suggested-replies">
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 shrink-0 text-brand" />
        <div className="scrollbar-none flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {notRead(replies) ? (
            <NotRead
              query={replies}
              namespace="chat"
              loading={<Spinner className="size-5 text-ink-faint" />}
              compact
            />
          ) : replies.data.replies.length === 0 ? (
            <p className="text-sm text-ink-soft">
              {t(leftOut ? "assist.skipped" : "assist.noSuggestions")}
            </p>
          ) : (
            replies.data.replies.map((reply) => (
              <Button
                key={reply}
                size="sm"
                variant="secondary"
                className="max-w-64 shrink-0"
                onClick={() => {
                  onPick(reply);
                  close();
                }}
              >
                <span className="truncate">{reply}</span>
              </Button>
            ))
          )}
        </div>
        <button
          type="button"
          aria-label={t("actions.close")}
          onClick={close}
          className="grid size-7 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-2"
        >
          <X className="size-4" />
        </button>
      </div>
      {/* Its line is there from the start, so that the answer moves nothing. */}
      <p className="mt-1 min-h-4 text-xs text-ink-soft">
        {leftOut && replies.data?.replies.length !== 0 && t("assist.skipped")}
      </p>
    </div>
  );
}
