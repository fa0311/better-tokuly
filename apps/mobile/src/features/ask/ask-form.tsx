import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { ask } from "@tokuly/api";
import { askKeys, charCount, QUESTION_MAX } from "@tokuly/core/ask";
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
import { useDraft } from "#/features/session/drafts";
import { sticker, useTheme } from "#/lib/theme";
import { boxAs, stillActive } from "./data";

/**
 * Asking a question on someone's box: 300 characters, anonymous unless the
 * asker chooses to sign (where the box allows it), a plain line about what
 * the owner will and will not see, and the "sent!" moment afterwards.
 * Attaching a picture is the web's for now.
 */
export function AskForm({ box }: { box: ask.QuestionBox }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [sent, setSent] = useState(false);
  const owner = box.owner!;
  const name = nameOf({ user: owner });
  const draft = useDraft(draftKey.question(owner.id), (words) => {
    if (!form.state.values.text) form.setFieldValue("text", words);
  });
  const [defaultValues] = useState({ text: draft.text, signed: false });
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      const { account, client } = boxAs();
      try {
        await client.askQuestion({
          user: owner.id,
          text: value.text.trim(),
          signed: box.allowSigned && value.signed,
          imageAssetId: "",
        });
        if (!stillActive(account)) return;
        draft.save("");
        void queryClient.invalidateQueries({ queryKey: askKeys.asked });
        formApi.reset({ text: "", signed: value.signed }, { keepDefaultValues: true });
        setSent(true);
      } catch (error) {
        if (stillActive(account)) showRefusal(formApi, error, QUESTION_FIELD_OF_REASON, "ask");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { text, signed: wantSigned } = useStore(form.store, (state) => state.values);
  const signed = box.allowSigned && wantSigned;

  if (sent)
    return (
      <View testID="ask-sent" className="items-center gap-2 py-4">
        <Text className="text-5xl leading-[60px]">💌</Text>
        <Heading centered>{t("askForm.sent")}</Heading>
        <Text className="text-center text-sm text-ink-soft">{t("askForm.sentBody")}</Text>
        <View className="mt-2 flex-row flex-wrap justify-center gap-2">
          <Button testID="ask-another" variant="secondary" size="sm" onPress={() => setSent(false)}>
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
    );

  return (
    <View className="gap-3">
      <SentFields sending={submitting} className="gap-3">
        <form.AppField
          name="text"
          validators={{ onChange: questionRule }}
          listeners={{ onChange: ({ value }) => draft.save(value) }}
        >
          {(field) => (
            <field.TextField
              labelHidden
              namespace="ask"
              testID="ask-input"
              label={t("askForm.placeholder")}
              placeholder={t("askForm.placeholder")}
              hint={`${charCount(text.trim())} / ${QUESTION_MAX}`}
              multiline
            />
          )}
        </form.AppField>
        {box.allowSigned && (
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
                          testID={`ask-${key}`}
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
        )}
      </SentFields>

      <View testID="ask-privacy-note" className="gap-1 rounded-2xl bg-surface-2 px-4 py-3">
        {signed ? (
          <Text className="text-sm font-bold text-ink">{t("askForm.signedNote", { name })}</Text>
        ) : (
          <>
            <Text className="text-sm font-bold text-ink">{t("askForm.anonymousNote")}</Text>
            <Text className="text-xs text-ink-soft">{t("askForm.anonymousNote2")}</Text>
          </>
        )}
      </View>

      <form.AppForm>
        <form.SubmitButton
          testID="ask-send"
          block
          size="lg"
          icon={<Send size={20} color={colors["on-brand"]} />}
        >
          {t("askForm.send")}
        </form.SubmitButton>
      </form.AppForm>
    </View>
  );
}
