import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { isNotAgreed, REWRITE_TONES } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { type Language, LOCALE_METADATA } from "@tokuly/i18n/language";
import { Languages, Sparkles, X } from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import type { ComposerAdd } from "#/components/message";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { assistClient } from "./ai-settings";
import { useAssistAgreement } from "./assist-consent";

/**
 * The AI writing assistant: rewrite the draft in another tone, suggest replies, translate a
 * message. Each use sends text to an outside AI service, so it happens only when the person
 * asks for it, and only once they agreed to who receives it (`./assist-consent`).
 */

/** How long an answer is waited for: the server gives the AI service 45 seconds, and says so if it takes longer. */
const ASSIST_LIMIT_MS = 60_000;

/** The toast with the undo of a rewriting: it goes with what it would undo. */
const REWRITTEN = "assist-rewritten";

export interface Assistant {
  /** What the assistant offers for the field as it is: rewriting what is typed, or reply ideas while it is empty. */
  add: ComposerAdd;
  /** An answer is on its way. */
  busy: boolean;
  /** Above the field: the reply ideas, once asked for. */
  ideas: ReactNode;
  /** The sheet of tones; drawn once by the composer. */
  node: ReactNode;
  /** The message went out: its undo and the ideas for it go. */
  sent(): void;
}

/**
 * The assistant of one composer. `field` names what is being written (the message being edited,
 * or the draft): an answer that arrives after the person turned to another one is dropped.
 */
export function useAssistant({
  conversationId,
  suggests = true,
  field,
  text,
  onText,
}: {
  conversationId: string;
  /** Reply ideas can be asked for here: the AI is given what the others wrote. */
  suggests?: boolean;
  field: string;
  text: string;
  onText(text: string): void;
}): Assistant {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const agreement = useAssistAgreement();
  const [choosing, setChoosing] = useState(false);
  const now = useRef({ field, text, onText });
  now.current = { field, text, onText };
  const undo = useRef(false);
  const forgetUndo = () => {
    if (undo.current) toast.dismiss(REWRITTEN);
    undo.current = false;
  };
  // What is undone belongs to the field it was written in.
  useEffect(() => forgetUndo, [field]);

  const rewriting = useMutation({
    mutationFn: (tone: chat.RewriteTone) =>
      agreement.use((agreedRecipient) =>
        assistClient().rewriteDraft(
          { text: text.trim(), tone, agreedRecipient },
          { timeoutMs: ASSIST_LIMIT_MS },
        ),
      ),
  });
  const rewrite = (tone: chat.RewriteTone) => {
    const before = now.current;
    // These callbacks run only while the composer is on screen.
    rewriting.mutate(tone, {
      onSuccess: (answer) => {
        // What was typed meanwhile is newer than the rewriting of what stood there before.
        if (!answer || now.current.field !== before.field || now.current.text !== before.text)
          return;
        now.current.onText(answer.text);
        forgetUndo();
        undo.current = true;
        say(
          CHAT_ANSWERS,
          "assist.rewritten",
          {},
          {
            id: REWRITTEN,
            step: () => {
              forgetUndo();
              now.current.onText(before.text);
            },
          },
        );
      },
      onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
    });
  };

  const suggesting = useMutation({
    mutationFn: () =>
      agreement.use((agreedRecipient) =>
        assistClient().suggestReplies(
          { conversationId, agreedRecipient },
          { timeoutMs: ASSIST_LIMIT_MS },
        ),
      ),
  });

  const typed = text.trim().length > 0;
  return {
    add: {
      key: "assist",
      edits: true,
      label: typed || !suggests ? t("assist.rewrite") : t("assist.suggest"),
      icon: Sparkles,
      disabled: rewriting.isPending || suggesting.isPending || (!typed && !suggests),
      onPress: () => (typed ? setChoosing(true) : suggesting.mutate()),
    },
    busy: rewriting.isPending,
    ideas: (
      <Ideas
        asked={suggesting}
        onClose={suggesting.reset}
        onPick={(reply) => {
          suggesting.reset();
          onText(typed ? `${text.trimEnd()} ${reply}` : reply);
        }}
      />
    ),
    node: (
      <ActionSheet
        visible={choosing}
        title={t("assist.rewrite")}
        onClose={() => setChoosing(false)}
        actions={REWRITE_TONES.map(({ tone, key }) => ({
          key: `tone-${key}`,
          label: t(`assist.tone.${key}`),
          icon: <Sparkles size={20} color={colors.brand} />,
          onPress: () => rewrite(tone),
        }))}
      />
    ),
    sent: () => {
      forgetUndo();
      suggesting.reset();
    },
  };
}

/** Reply ideas; a tap puts one in the field. */
function Ideas({
  asked,
  onPick,
  onClose,
}: {
  asked: {
    status: "idle" | "pending" | "success" | "error";
    data?: chat.SuggestRepliesResponse;
    error: unknown;
  };
  onPick(reply: string): void;
  onClose(): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  // Nothing to show for "not agreed" either.
  if (asked.status === "idle" || (asked.status === "success" && !asked.data)) return null;
  const said = (text: string, danger = false) => (
    <Text
      accessibilityLiveRegion="polite"
      className={`flex-1 text-sm ${danger ? "text-danger" : "text-ink-soft"}`}
    >
      {text}
    </Text>
  );
  const leftOut = asked.data?.messagesLeftOut === true;
  return (
    <View testID="assist-ideas" className="gap-1">
      <View className="flex-row items-center gap-2">
        <Sparkles size={18} color={colors.brand} />
        {!asked.data ? (
          asked.status === "error" ? (
            said(errorMessage(asked.error, { namespace: "chat" }), true)
          ) : (
            <View className="flex-1 items-start">
              <ActivityIndicator color={colors.brand} />
            </View>
          )
        ) : asked.data.replies.length === 0 ? (
          said(t(leftOut ? "assist.skipped" : "assist.noSuggestions"))
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            className="flex-1"
            contentContainerClassName="gap-2"
          >
            {asked.data.replies.map((reply, index) => (
              <Pressable
                key={reply}
                testID={`assist-idea-${index}`}
                accessibilityRole="button"
                onPress={() => onPick(reply)}
                className="max-w-64 justify-center rounded-2xl border-2 border-line bg-surface px-3 py-2 active:bg-surface-2"
              >
                <Text numberOfLines={2} className="text-sm font-bold text-ink">
                  {reply}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
        <Pressable
          testID="assist-ideas-close"
          accessibilityRole="button"
          accessibilityLabel={t("actions.close")}
          onPress={onClose}
          hitSlop={8}
          className="size-9 items-center justify-center"
        >
          <X size={18} color={colors["ink-soft"]} />
        </Pressable>
      </View>
      {/* Its line is there from the start, so that the answer moves nothing. */}
      <Text className="min-h-4 text-xs text-ink-soft">
        {leftOut && asked.data?.replies.length !== 0 ? t("assist.skipped") : ""}
      </Text>
    </View>
  );
}

/**
 * A language the app itself speaks, in its own name: the phone's JavaScript engine has no names
 * of languages (`Intl.DisplayNames`), and the heading does without one for the others.
 */
function languageName(tag: string): string | undefined {
  const known = LOCALE_METADATA as Partial<Record<string, { label: string }>>;
  return (known[tag as Language] ?? known[tag.split("-")[0] ?? ""])?.label;
}

const translationQuery = (message: chat.Message, language: string) => ({
  queryKey: ["chat", "translation", message.id, language, message.text],
  staleTime: Number.POSITIVE_INFINITY,
  retry: false,
});

const translate =
  (message: chat.Message, targetLanguage: string) => (agreedRecipient: chat.AssistRecipient) =>
    assistClient().translateMessage({ messageId: message.id, targetLanguage, agreedRecipient });

/**
 * Translates a message the person asked to have translated: `show` puts its `TranslationBlock`
 * under the bubble once they agreed to who receives it, and takes it away when nothing was sent.
 */
export function useTranslate(show: (messageId: string, shown: boolean) => void) {
  const { i18n } = useTranslation("chat");
  const queryClient = useQueryClient();
  const agreement = useAssistAgreement();
  return async (message: chat.Message) => {
    let shown = false;
    const place = (on: boolean) => {
      shown = on;
      show(message.id, on);
    };
    try {
      await agreement.use(async (agreed) => {
        place(true);
        try {
          return await queryClient.fetchQuery({
            ...translationQuery(message, i18n.language),
            queryFn: () => translate(message, i18n.language)(agreed),
          });
        } catch (error) {
          if (isNotAgreed(error)) place(false);
          throw error;
        }
      });
    } catch (error) {
      // A translation on screen says itself what went wrong with it.
      if (!shown) toast.error(errorMessage(error, { namespace: "chat" }));
    }
  };
}

/**
 * The translation of a message, under its bubble, once the person asked for it. The message goes
 * out again by itself when it was edited, or comes back on screen after a while: only to a
 * recipient the person agreed to, else the translation goes and the next tap asks.
 */
export function TranslationBlock({ message, onHide }: { message: chat.Message; onHide(): void }) {
  const { t, i18n } = useTranslation("chat");
  const { colors } = useTheme();
  const agreement = useAssistAgreement();
  const translation = useQuery({
    ...translationQuery(message, i18n.language),
    queryFn: () => agreement.repeat(translate(message, i18n.language)),
  });
  const notAgreed = isNotAgreed(translation.error);
  const hide = useRef(onHide);
  hide.current = onHide;
  useEffect(() => {
    if (notAgreed) hide.current();
  }, [notAgreed]);
  if (notAgreed) return null;
  const from = translation.data && languageName(translation.data.sourceLanguage);
  return (
    <View
      testID="translation"
      className="max-w-full gap-1 rounded-2xl border-2 border-dashed border-line bg-surface px-3 py-2"
    >
      <View className="flex-row items-center gap-1.5">
        <Languages size={14} color={colors.brand} />
        <Text className="shrink text-xs font-black text-brand">
          {from ? t("assist.translatedFrom", { language: from }) : t("assist.translation")}
        </Text>
        <Pressable
          testID="translation-hide"
          accessibilityRole="button"
          accessibilityLabel={t("assist.hideTranslation")}
          onPress={onHide}
          hitSlop={12}
          className="ml-auto pl-2"
        >
          <X size={16} color={colors["ink-soft"]} />
        </Pressable>
      </View>
      {translation.isPending ? (
        <ActivityIndicator color={colors.brand} />
      ) : translation.isLoadingError ? (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {errorMessage(translation.error, { namespace: "chat" })}
        </Text>
      ) : (
        <Text
          style={{ writingDirection: "auto", textAlign: "auto" }}
          className="text-base text-ink"
        >
          {translation.data.text}
        </Text>
      )}
    </View>
  );
}
