import { useQueryClient } from "@tanstack/react-query";
import { ask, type common } from "@tokuly/api";
import {
  ANSWER_MAX,
  ASK_PICTURE,
  ASK_PICTURE_PURPOSE,
  charCount,
  dropFromInbox,
  editedPicture,
  refreshAnswers,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { ANSWER_FOR } from "@tokuly/core/audience/ask";
import { draftKey } from "@tokuly/core/drafts";
import { sentState } from "@tokuly/core/media";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { Button } from "#/components/button";
import { FillsDown } from "#/components/held";
import { KeyboardFormWithBar } from "#/components/keyboard";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Gone, NotRead, notRead, Section } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { TextInput } from "#/components/sheet-text";
import { Attached } from "#/features/media/attached";
import { type PendingPhoto, usePhotoUploads } from "#/features/media/photos";
import { useDraft } from "#/features/session/drafts";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { pictureUrl } from "#/lib/picture";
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

/** The picture that is on the answer, as one that is up already. */
const photoOf = (image: common.Image | undefined): PendingPhoto[] =>
  image
    ? [
        {
          key: image.assetId,
          kind: "image",
          uri: pictureUrl(image, 120) ?? image.url,
          assetId: image.assetId,
          upload: sentState(1),
        },
      ]
    : [];

/** Text, one picture or one stamp, and who may read it, as on the web. */
function AnswerForm({ question }: { question: ask.Question }) {
  const { t } = useTranslation("ask");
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
  const [stamp, setStamp] = useState(existing?.stamp);
  const photos = usePhotoUploads(ASK_PICTURE.max, {
    initial: photoOf(existing?.image),
    purposes: () => [ASK_PICTURE_PURPOSE],
  });
  const guard = useUnsavedGuard(
    photos.photos[0]?.key !== existing?.image?.assetId ||
      stamp?.id !== existing?.stamp?.id ||
      (existing !== undefined && (text !== existing.text || audience !== before)),
  );
  const [sending, setSending] = useState(false);
  const map = useOnTheMap();
  const [picture] = photos.assetIds;
  const length = charCount(text.trim());
  const ready =
    (length > 0 || stamp !== undefined || picture !== undefined) &&
    length <= ANSWER_MAX &&
    !photos.busy &&
    !photos.failed;

  const submit = async () => {
    const { account, client } = boxAs();
    const body = {
      questionId: question.id,
      text: text.trim(),
      stampId: stamp?.id ?? "",
      audience,
    };
    setSending(true);
    try {
      const answered = existing
        ? (
            await client.updateAnswer({
              ...body,
              imageAssetId: editedPicture(existing.image?.assetId, picture),
            })
          ).question
        : (await client.answerQuestion({ ...body, imageAssetId: picture ?? "", onMap: map.onMap }))
            .question;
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
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      {/* What goes with the words and what sends them ride on the keyboard, however high the question is. */}
      <KeyboardFormWithBar
        testID="ask-answer-screen"
        contentContainerClassName="gap-4 px-4 pt-4 pb-6"
        bar={
          // Drawn by hand: the tools of what is written and its button, on the keyboard.
          <View className="flex-row items-center gap-3 border-t border-line bg-surface px-4 py-2">
            <View className="w-[176px]">
              <Attached
                testID="ask-answer"
                photos={photos}
                addPhoto={t("answer.image")}
                stamp={{
                  value: stamp,
                  onChange: setStamp,
                  add: t("answer.stamp"),
                  remove: t("answer.removeAttachment"),
                  instead: true,
                }}
              />
            </View>
            <View className="flex-1">
              <Button
                testID="ask-answer-submit"
                block
                loading={sending}
                disabled={!ready}
                onPress={() => void submit()}
              >
                {existing ? t("answer.save") : t("answer.submit")}
              </Button>
            </View>
          </View>
        }
      >
        <FillsDown>
          {/* Drawn by hand: the question that is being answered, in its own bubble. */}
          <View className="gap-1 rounded-2xl bg-brand-soft px-4 py-3">
            <Sender anonymous={question.anonymous} user={question.asker} />
            <Text className="text-base leading-6 font-black text-ink">{question.text}</Text>
            <Picture image={question.image} small />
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
        </FillsDown>
      </KeyboardFormWithBar>
    </SafeAreaView>
  );
}
