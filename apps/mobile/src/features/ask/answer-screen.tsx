import { useQueryClient } from "@tanstack/react-query";
import type { ask } from "@tokuly/api";
import {
  ANSWER_AUDIENCES,
  ANSWER_MAX,
  answerAudiences,
  charCount,
  dropFromInbox,
  refreshAnswers,
} from "@tokuly/core/ask";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { Field } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { notThere } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import { boxAs, stillActive, useQuestion } from "./data";
import { Counter, Picture, Sender, showAskError } from "./parts";

const AUDIENCE_EMOJI = { public: "🌏", friends: "👥", private: "🔒" } as const;

/** `/ask/answer/<id>`: answering a question of one's own box, or editing that answer. */
export function AnswerScreen({ questionId }: { questionId: string }) {
  const { t } = useTranslation("ask");
  const me = useMe();
  const {
    data: question,
    isPending,
    isError,
    error,
    refetch,
    isLoadingError,
  } = useQuestion(questionId);
  if (isPending) return <Spinner />;
  // Only the owner of the box answers; anyone else is refused by the server, so there is nothing here for them.
  // A read that failed is not "not found": it says so and can be tried again.
  if (isLoadingError && !notThere(error))
    return <LoadFailed error={error} retry={() => void refetch()} />;
  if ((isError && notThere(error)) || !question || question.owner?.id !== me?.user?.id)
    return (
      <EmptyState emoji="🫥" title={t("question.notFound")} body={t("question.notFoundBody")} />
    );
  return <AnswerForm question={question} />;
}

/**
 * Text and who may read it. A picture or stamp already on the answer stays
 * as it is (attaching new ones is the web's for now).
 */
function AnswerForm({ question }: { question: ask.Question }) {
  const { t } = useTranslation("ask");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const existing = question.answer;
  const [text, setText] = useState(existing?.text ?? "");
  const limited = useMe()?.publicPostingLimited ?? false;
  const { offered, initial } = answerAudiences(limited, existing?.audience);
  const [audience, setAudience] = useState(initial);
  const [sending, setSending] = useState(false);
  const map = useOnTheMap();
  const attached = Boolean(existing?.image || existing?.stamp);
  const length = charCount(text.trim());
  const ready = (length > 0 || attached) && length <= ANSWER_MAX;

  const submit = async () => {
    const { account, client } = boxAs();
    const body = {
      questionId: question.id,
      text: text.trim(),
      // Unset keeps the picture that is there; the stamp is sent as it is.
      stampId: existing?.stamp?.id ?? "",
      audience: ANSWER_AUDIENCES.find(({ key }) => key === audience)?.value,
    };
    setSending(true);
    try {
      const answered = existing
        ? (await client.updateAnswer(body)).question
        : (await client.answerQuestion({ ...body, imageAssetId: "", onMap: map.onMap })).question;
      if (!stillActive(account)) return;
      if (!existing) dropFromInbox(queryClient, question.id);
      refreshAnswers(queryClient, answered);
      toast.success(existing ? t("answer.saved") : t("answer.done"));
      router.back();
    } catch (error) {
      if (stillActive(account)) showAskError(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <Page testID="ask-answer-screen">
      <View className="gap-1 rounded-2xl bg-brand-soft px-4 py-3">
        <Sender anonymous={question.anonymous} user={question.asker} />
        <Text className="text-base leading-6 font-black text-ink">{question.text}</Text>
        <Picture image={question.image} />
      </View>
      <View className="rounded-control border-2 border-line bg-surface px-4 pt-3 pb-2">
        <TextInput
          testID="ask-answer-input"
          value={text}
          onChangeText={setText}
          placeholder={t("answer.placeholder")}
          accessibilityLabel={t("answer.placeholder")}
          placeholderTextColor={colors["ink-faint"]}
          multiline
          autoFocus
          textAlignVertical="top"
          className="min-h-28 text-base leading-6 text-ink"
        />
        <View className="items-end">
          <Counter text={text.trim()} max={ANSWER_MAX} />
        </View>
      </View>
      {attached && <Text className="px-1 text-xs text-ink-soft">{tm("ask.keepsAttachment")}</Text>}
      <Field label={t("answer.audience")}>
        <View
          accessibilityRole="radiogroup"
          className="flex-row gap-1 rounded-full bg-surface-3 p-1"
        >
          {offered.map(({ key }) => {
            const active = key === audience;
            return (
              <Pressable
                key={key}
                testID={`ask-audience-${key}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => setAudience(key)}
                className={`h-9 flex-1 flex-row items-center justify-center gap-1 rounded-full ${active ? "bg-surface" : ""}`}
                style={
                  active ? sticker(colors, "sm") : { borderWidth: 2, borderColor: "transparent" }
                }
              >
                <Text className="text-sm">{AUDIENCE_EMOJI[key]}</Text>
                <Text
                  numberOfLines={1}
                  className={`text-sm font-black ${active ? "text-ink" : "text-ink-soft"}`}
                >
                  {t(`answer.audiences.${key}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text className="px-2 text-xs text-ink-soft">{t(`answer.audiences.${audience}Hint`)}</Text>
        {limited && (
          <Text testID="ask-audience-limited" className="px-2 text-xs text-ink-faint">
            {t("answer.audiences.limited")}
          </Text>
        )}
      </Field>
      {/* Where it was given is where it is first given: an edit moves nothing. */}
      {!existing && <OnTheMapSwitch place={map} disabled={sending} />}
      <Button
        testID="ask-answer-submit"
        block
        size="lg"
        loading={sending}
        disabled={!ready}
        onPress={() => void submit()}
      >
        {existing ? t("answer.save") : t("answer.submit")}
      </Button>
    </Page>
  );
}
