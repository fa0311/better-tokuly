import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { ask, common } from "@tokuly/api";
import {
  ASK_PICTURE,
  ASK_PICTURE_PURPOSE,
  askKeys,
  charCount,
  QUESTION_MAX,
} from "@tokuly/core/ask";
import { QUESTION_FIELD_OF_REASON, questionRule } from "@tokuly/core/ask/rules";
import { draftKey } from "@tokuly/core/drafts";
import { router } from "expo-router";
import { Send } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { useNameOf } from "#/components/identity";
import { AsksOverAttached } from "#/components/leave-guard";
import { ReadWhileWriting } from "#/components/reveal";
import { Attached } from "#/features/media/attached";
import { usePhotoUploads } from "#/features/media/photos";
import { useDraft } from "#/features/session/drafts";
import { sticker, useTheme } from "#/lib/theme";
import { boxAs, stillActive } from "./data";
import { InTurn } from "./parts";
import { WritingBar } from "./writing";

/**
 * What is sent to somebody's box or as a response to their prompt, as on the web: 300 characters, a picture (where the
 * box takes them), anonymous unless whoever writes chooses to sign (where that is allowed), and a plain line about what
 * the other will and will not see. `fields` stand in the page, `bar` is that of its `WritingPage`.
 */
export function useSendForm({
  recipient,
  allowSigned,
  allowImages,
  placeholder,
  submitLabel,
  draftKey: kept,
  testID,
  onSend,
}: {
  recipient: common.UserSummary;
  allowSigned: boolean;
  allowImages: boolean;
  placeholder: string;
  submitLabel: string;
  /** What is typed and not sent is kept under it. */
  draftKey: string;
  /** Names the field, its choice and its button: `<testID>-input`, `-add-photo`, `-anonymous`, `-signed`, `-send`. */
  testID: string;
  /** Sends it: `false` when somebody else is signed in by now. A refusal is thrown, and the form says it. */
  onSend(input: { text: string; signed: boolean; imageAssetId: string }): Promise<boolean>;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const draft = useDraft(kept, (words) => {
    if (!form.state.values.text) form.setFieldValue("text", words);
  });
  const photos = usePhotoUploads(ASK_PICTURE.max, { purposes: () => [ASK_PICTURE_PURPOSE] });
  const [defaultValues] = useState({ text: draft.text, signed: false });
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      try {
        const sent = await onSend({
          text: value.text.trim(),
          signed: allowSigned && value.signed,
          imageAssetId: photos.assetIds[0] ?? "",
        });
        if (!sent) return;
        draft.save("");
        formApi.reset({ text: "", signed: value.signed }, { keepDefaultValues: true });
        photos.clear();
      } catch (error) {
        showRefusal(formApi, error, QUESTION_FIELD_OF_REASON, "ask");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { text, signed: wantSigned } = useStore(form.store, (state) => state.values);
  const signed = allowSigned && wantSigned;

  const fields = (
    <ReadWhileWriting>
      <SentFields sending={submitting}>
        <form.AppField
          name="text"
          validators={{ onChange: questionRule }}
          listeners={{ onChange: ({ value }) => draft.save(value) }}
        >
          {(field) => (
            <field.TextField
              labelHidden
              namespace="ask"
              testID={`${testID}-input`}
              label={placeholder}
              placeholder={placeholder}
              hint={`${charCount(text.trim())} / ${QUESTION_MAX}`}
              multiline
            />
          )}
        </form.AppField>
      </SentFields>
      {allowImages && <Text className="text-xs text-ink-soft">{t("askForm.imageNote")}</Text>}
      {/* Both in one place, so what is under it stays where it is when the choice changes. */}
      <View
        testID={`${testID}-privacy-note`}
        className="flex-row items-start rounded-2xl bg-surface-2 px-4 py-3"
      >
        <InTurn shown={!signed}>
          <Text className="text-sm font-bold text-ink">{t("askForm.anonymousNote")}</Text>
          <Text className="mt-1 text-xs text-ink-soft">{t("askForm.anonymousNote2")}</Text>
        </InTurn>
        {allowSigned && (
          <InTurn over shown={signed}>
            <Text className="text-sm font-bold text-ink">
              {t("askForm.signedNote", { name: nameOf({ user: recipient }) })}
            </Text>
          </InTurn>
        )}
      </View>

      <AsksOverAttached attached={photos.photos.length > 0} />
    </ReadWhileWriting>
  );
  const bar = (
    <WritingBar
      attached={
        allowImages && (
          <SentFields sending={submitting}>
            <Attached testID={testID} photos={photos} addPhoto={t("askForm.addImage")} />
          </SentFields>
        )
      }
    >
      {allowSigned && (
        <SentFields sending={submitting}>
          <form.AppField name="signed">
            {(field) => (
              <field.Control>
                {(chosen: boolean, change) => (
                  <View
                    accessibilityRole="radiogroup"
                    className="flex-row gap-1 rounded-full bg-surface-3 p-1"
                  >
                    {(
                      [
                        ["anonymous", false, "🙈"],
                        ["signed", true, "🙋"],
                      ] as const
                    ).map(([key, value, emoji]) => {
                      const active = chosen === value;
                      return (
                        <Pressable
                          key={key}
                          testID={`${testID}-${key}`}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: active }}
                          onPress={() => change(value)}
                          className={`h-9 flex-1 flex-row items-center justify-center gap-1 rounded-full ${active ? "bg-surface" : ""}`}
                          style={
                            active
                              ? sticker(colors, "sm")
                              : { borderWidth: 2, borderColor: "transparent" }
                          }
                        >
                          <Text className="text-sm">{emoji}</Text>
                          <Text
                            numberOfLines={1}
                            className={`text-sm font-black ${active ? "text-ink" : "text-ink-soft"}`}
                          >
                            {t(`askForm.${key}`)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </field.Control>
            )}
          </form.AppField>
        </SentFields>
      )}
      <form.AppForm>
        <form.SubmitButton
          testID={`${testID}-send`}
          block
          icon={<Send size={20} color={colors["on-brand"]} />}
          disabled={photos.busy || photos.failed}
        >
          {photos.busy ? t("askForm.uploading") : submitLabel}
        </form.SubmitButton>
      </form.AppForm>
    </WritingBar>
  );
  return { fields, bar };
}

/** Asking a question on someone's box, with the "sent!" moment afterwards: then there is no `bar`. */
export function useAskForm(box: ask.QuestionBox) {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const [sent, setSent] = useState(false);
  const owner = box.owner!;
  const { fields, bar } = useSendForm({
    recipient: owner,
    allowSigned: box.allowSigned,
    allowImages: box.allowImages,
    placeholder: t("askForm.placeholder"),
    submitLabel: t("askForm.send"),
    draftKey: draftKey.question(owner.id),
    testID: "ask",
    onSend: async (input) => {
      const { account, client } = boxAs();
      try {
        await client.askQuestion({ user: owner.id, ...input });
      } catch (error) {
        if (stillActive(account)) throw error;
        return false;
      }
      if (!stillActive(account)) return false;
      void queryClient.invalidateQueries({ queryKey: askKeys.asked });
      setSent(true);
      return true;
    },
  });
  const card = (
    // The form keeps its room under what is said after it, so the page below stays where it is.
    <View className="flex-row items-start">
      <InTurn shown={!sent}>{fields}</InTurn>
      {sent && (
        <InTurn over shown>
          <View testID="ask-sent" className="items-center gap-2 py-4">
            <Text className="text-5xl leading-[60px]">💌</Text>
            <Heading centered>{t("askForm.sent")}</Heading>
            <Text className="text-center text-sm text-ink-soft">{t("askForm.sentBody")}</Text>
            <View className="mt-2 flex-row flex-wrap justify-center gap-2">
              <Button
                testID="ask-another"
                variant="secondary"
                size="sm"
                onPress={() => setSent(false)}
              >
                {t("askForm.another")}
              </Button>
              <Button
                testID="ask-see-sent"
                variant="secondary"
                size="sm"
                onPress={() => router.push("/ask/sent")}
              >
                {t("askForm.seeSent")}
              </Button>
            </View>
          </View>
        </InTurn>
      )}
    </View>
  );
  return { card, bar: sent ? undefined : bar };
}
