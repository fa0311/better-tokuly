import { type chat, errorReason } from "@tokuly/api";
import {
  mayAskAgain,
  offersSummary,
  readSummary,
  SUMMARY_BEGUN,
  type SummaryInHand,
} from "@tokuly/core/chat";
import { dayWithTime } from "@tokuly/core/format";
import { Sparkles } from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Sheet } from "#/components/sheet";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { assistClient, useAssistSettings } from "./ai-settings";
import { useEnableBot } from "./bot";
import { clock, dayLabel } from "./text";

/** What was unread when the conversation was opened: after which message, and how many. */
export interface Missed {
  after: bigint;
  count: number;
}

/** How much of the window's height the sheet takes, however much it says. */
const SHEET_HEIGHT = 0.6;

/**
 * The summary of what was missed in a group (`@tokuly/core/chat`): `ask` is there when "unread from
 * here" offers one, and `sheet` is drawn by the screen.
 */
export function useSummary(
  conversation: chat.Conversation,
  missed: Missed | null | undefined,
): { ask?: () => void; sheet: ReactNode } {
  const settings = useAssistSettings();
  const enable = useEnableBot();
  const [open, setOpen] = useState(false);
  if (!missed || !offersSummary(conversation, settings.data, missed.count)) return { sheet: null };
  const agree = (then: () => void) =>
    enable.mutate(undefined, { onSuccess: (agreed) => agreed && then() });
  return {
    ask: () => {
      if (settings.data?.botRecipientAgreed) setOpen(true);
      else agree(() => setOpen(true));
    },
    sheet: (
      <Sheet visible={open} onClose={() => setOpen(false)} testID="summary-sheet">
        <SummaryText
          open={open}
          onClose={() => setOpen(false)}
          conversationId={conversation.id}
          afterSeq={missed.after}
          agree={agree}
        />
      </Sheet>
    ),
  };
}

/** The summary itself: it lives as long as the sheet that shows it. As tall from the start as it gets. */
function SummaryText({
  open,
  onClose,
  conversationId,
  afterSeq,
  agree,
}: {
  open: boolean;
  onClose(): void;
  conversationId: string;
  afterSeq: bigint;
  /** Asks who may receive what is read, when they have not agreed to it. */
  agree(then: () => void): void;
}) {
  const { t, i18n } = useTranslation("chat");
  const { t: tc } = useTranslation("common");
  const { height } = useWindowDimensions();
  const { colors } = useTheme();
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

  const again = () => {
    const ask = () => setAttempt((count) => count + 1);
    if (errorReason(summary.error) === "AI_RECIPIENT_NOT_AGREED") agree(ask);
    else ask();
  };
  const { state, text, leftOut, beginsAt } = summary;
  const begins = beginsAt?.getTime();
  return (
    <View className="gap-3 px-3 pt-2 pb-1" style={{ height: height * SHEET_HEIGHT }}>
      <Heading lead={t("bot.summary.lead")}>{t("bot.summary.title")}</Heading>
      <ScrollView className="flex-1" contentContainerClassName="gap-2">
        {begins !== undefined && (
          <Text className="text-sm leading-5 text-ink-soft">
            {t("bot.summary.beginsAt", {
              at: dayWithTime(i18n.language, dayLabel(begins), clock(begins)),
            })}
          </Text>
        )}
        {leftOut && (
          <Text testID="summary-left-out" className="text-sm leading-5 text-ink-soft">
            {t("bot.summary.leftOut")}
          </Text>
        )}
        <Text testID="summary-text" className="text-base leading-7 text-ink">
          {text}
        </Text>
      </ScrollView>
      <View className="min-h-11 flex-row items-center gap-3">
        <View className="min-w-0 flex-1 flex-row items-center gap-2">
          {state === "writing" && <ActivityIndicator size="small" color={colors.brand} />}
          <Text
            testID="summary-state"
            accessibilityLiveRegion="polite"
            className="min-w-0 flex-1 text-sm font-bold text-ink-soft"
          >
            {state === "writing"
              ? t("bot.summary.writing")
              : state === "nothing"
                ? t("bot.summary.nothing")
                : state === "stopped"
                  ? t("bot.summary.stopped")
                  : state === "failed"
                    ? errorMessage(summary.error, { namespace: "chat" })
                    : ""}
          </Text>
        </View>
        {state === "writing" ? (
          <Button testID="summary-stop" variant="secondary" onPress={() => inHand.current?.stop()}>
            {t("bot.stop")}
          </Button>
        ) : state === "failed" && mayAskAgain(summary.error) ? (
          <Button testID="summary-again" onPress={again}>
            {tc("actions.retry")}
          </Button>
        ) : (
          <Button testID="summary-close" variant="secondary" onPress={onClose}>
            {tc("actions.close")}
          </Button>
        )}
      </View>
    </View>
  );
}

/** On "unread from here", over its line: nothing moves when it is there a moment later. */
export function SummaryButton({ onPress }: { onPress(): void }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <View className="absolute top-0 right-4 bottom-0 justify-center">
      <Pressable
        testID="summarize-unread"
        accessibilityRole="button"
        accessibilityLabel={t("bot.summary.askLong")}
        onPress={onPress}
        hitSlop={6}
        className="h-8 flex-row items-center gap-1 rounded-full border-2 border-line bg-surface px-3 active:bg-surface-2"
      >
        <Sparkles size={14} color={colors.brand} />
        <Text className="text-xs font-black text-ink">{t("bot.summary.ask")}</Text>
      </Pressable>
    </View>
  );
}
