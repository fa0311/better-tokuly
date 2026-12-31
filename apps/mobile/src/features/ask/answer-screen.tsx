import { useQueryClient } from "@tanstack/react-query";
import { ask } from "@tokuly/api";
import { ANSWER_MAX, charCount, dropFromInbox, refreshAnswers } from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { ANSWER_FOR } from "@tokuly/core/audience/ask";
import { draftKey } from "@tokuly/core/drafts";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { Button } from "#/components/button";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Gone, NotRead, notRead, Page, Section } from "#/components/page";
import { TextInput } from "#/components/sheet-text";
import { useDraft } from "#/features/session/drafts";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { boxAs, stillActive, useQuestion } from "./data";
import { Counter, Picture, Sender, showAskError } from "./parts";

/** `/ask/answer/<id>`: answering a question of one's own box, or editing that answer. */
export function AnswerScreen({ questionId }: { questionId: string }) {
  const me = useMe();
  const query = useQuestion(questionId);
  const question = query.data;
  if (notRead(query)) return <NotRead query={query} />;
  // Only the owner of the box answers; anyone else is refused by the server, so there is nothing here for them.
  if (!question || question.owner?.id !== me?.user?.id) return <Gone />;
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
  const [before] = useState(existing?.audience || ask.AnswerAudience.PUBLIC);
  const [audience, setAudience] = useState(before);
  // An answer not sent yet is kept; one that is there already is only changed.
  const draft = useDraft(existing ? undefined : draftKey.answer(question.id), (words) => {
    if (!text) setText(words);
  });
  const [text, setText] = useState(existing?.text ?? draft.text);
  const guard = useUnsavedGuard(
    existing !== undefined && (text !== existing.text || audience !== before),
  );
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
      audience,
    };
    setSending(true);
    try {
      const answered = existing
        ? (await client.updateAnswer(body)).question
        : (await client.answerQuestion({ ...body, imageAssetId: "", onMap: map.onMap })).question;
      if (!stillActive(account)) return;
      draft.save("");
      if (!existing) dropFromInbox(queryClient, question.id);
      refreshAnswers(queryClient, answered);
      say(ASK_ANSWERS, existing ? "answer.saved" : "answer.done");
      guard.leave(() => router.back());
    } catch (error) {
      if (stillActive(account)) showAskError(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <Page testID="ask-answer-screen">
      {/* Drawn by hand: the question that is being answered, in its own bubble. */}
      <View className="gap-1 rounded-2xl bg-brand-soft px-4 py-3">
        <Sender anonymous={question.anonymous} user={question.asker} />
        <Text className="text-base leading-6 font-black text-ink">{question.text}</Text>
        <Picture image={question.image} />
      </View>
      <View className="rounded-control border-2 border-line bg-surface px-4 pt-3 pb-2">
        <TextInput
          testID="ask-answer-input"
          value={text}
          onChangeText={(next) => {
            setText(next);
            draft.save(next);
          }}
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
      <Section>
        <AudienceField
          testID="ask-audience"
          offer={ANSWER_FOR}
          value={audience}
          onChange={setAudience}
          note={audience === ask.AnswerAudience.PUBLIC ? t("answer.publicNote") : undefined}
        />
      </Section>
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
