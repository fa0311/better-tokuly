import type { notes } from "@tokuly/api";
import { botAnswerSays } from "@tokuly/core/notes";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { UserFace, UserName } from "#/components/identity";
import { useAskBotAgain } from "./actions";

/** The card's words, in lines of their own height: what is folded away ends between two of them. */
const LINE = 22;
const LINES = 3;

/**
 * What Tokuly Bot answers to a note, on the note's card, as on the web. It has its height from the first time the
 * note is shown, whatever it comes to say: three lines and one below them, so nothing moves when the answer comes; a
 * tap shows all of a longer one. Why there is none, that notes were left out and that one can
 * ask again, the server tells the asker alone.
 */
export function BotAnswer({
  noteId,
  answer,
}: {
  noteId: string;
  answer: notes.NoteBotAnswer;
}) {
  const { t } = useTranslation("notes");
  const { fontScale } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const askAgain = useAskBotAgain();
  const [height, setHeight] = useState(0);
  // Another answer, to other words, is folded again.
  const [shown, setShown] = useState(answer.text);
  if (shown !== answer.text) {
    setShown(answer.text);
    setOpen(false);
  }
  const says = botAnswerSays(answer);
  // The text grows with the size the person set in the system.
  const folded = LINE * LINES * fontScale;
  const folds = !says && (height > folded + 1 || answer.notesLeftOut);
  return (
    <View
      testID="note-bot-answer"
      accessibilityLabel={t("bot.label")}
      className="rounded-2xl border border-line bg-surface-2 px-3 pt-2 pb-1"
    >
      <View className="flex-row items-center gap-1.5">
        <UserFace user={answer.bot} size="xs" />
        <UserName user={answer.bot} size="sm" />
      </View>
      <View
        accessibilityLiveRegion="polite"
        className="mt-1 overflow-hidden"
        style={open ? { minHeight: folded } : { height: folded }}
      >
        {says ? (
          <>
            <Text style={{ lineHeight: LINE }} className="text-sm text-ink-soft">
              {t(says.line)}
            </Text>
            {says.why && <Text className="text-xs leading-5 text-ink">{t(says.why)}</Text>}
          </>
        ) : (
          // Of its own height, whatever is seen of it: that says whether there is more.
          <View className={open ? "" : "absolute inset-x-0 top-0"}>
            <Text
              testID="note-bot-answer-text"
              onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
              style={{ lineHeight: LINE }}
              className="text-sm text-ink"
            >
              {answer.text}
            </Text>
          </View>
        )}
      </View>
      {open && answer.notesLeftOut && (
        <Text className="mt-1 text-xs text-ink-soft">{t("bot.leftOutLong")}</Text>
      )}
      <View className="flex-row items-center gap-2" style={{ minHeight: 28 * fontScale }}>
        <Text numberOfLines={1} className="min-w-0 flex-1 text-xs text-ink-soft">
          {!open && answer.notesLeftOut ? t("bot.leftOut") : ""}
        </Text>
        {folds && (
          <Pressable
            testID="note-bot-answer-more"
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}
            onPress={() => setOpen((value) => !value)}
          >
            <Text className="text-xs font-black text-ink-soft">
              {t(open ? "bot.less" : "bot.more")}
            </Text>
          </Pressable>
        )}
        {says?.why === "bot.why.notAllowed" && (
          <Pressable
            testID="note-bot-answer-settings"
            accessibilityRole="link"
            hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}
            onPress={() => router.push("/settings/chat-ai")}
          >
            <Text className="text-xs font-black text-brand">{t("bot.settings")}</Text>
          </Pressable>
        )}
        {answer.canAskAgain && (
          <Pressable
            testID="note-bot-answer-again"
            accessibilityRole="button"
            accessibilityState={{ disabled: asking }}
            disabled={asking}
            hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}
            onPress={async () => {
              setAsking(true);
              await askAgain(noteId);
              setAsking(false);
            }}
          >
            <Text className={`text-xs font-black text-brand ${asking ? "opacity-50" : ""}`}>
              {t("bot.askAgain")}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
