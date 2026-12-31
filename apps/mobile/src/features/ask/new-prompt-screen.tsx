import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import {
  askKeys,
  charCount,
  PROMPT_DURATIONS,
  PROMPT_MAX,
  type PromptDuration,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { PROMPT_FIELD_OF_REASON, promptRule } from "@tokuly/core/ask/rules";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { useUnsavedGuard } from "#/components/leave-guard";
import { SafeAreaView } from "#/components/safe-area";
import { EmojiPicker } from "#/features/emoji/picker";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { asAccount, promptClient } from "./data";

/**
 * `/ask/new-prompt`: a prompt for all friends — its question (or one of the
 * ideas), an emoji, and how long it takes responses. Once made, its page
 * opens.
 */
export function NewPromptScreen() {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState(false);
  const ideas = t("prompts.form.ideas", { returnObjects: true }) as string[];
  const form = useAppForm({
    defaultValues: { text: "", emoji: "💭", duration: "h24" as PromptDuration },
    onSubmit: async ({ value, formApi }) => {
      const client = promptClient();
      try {
        const answer = await asAccount(() =>
          client.createPrompt({
            text: value.text.trim(),
            emoji: value.emoji,
            durationSeconds: PROMPT_DURATIONS[value.duration],
          }),
        );
        if (!answer?.prompt) return;
        void queryClient.invalidateQueries({ queryKey: askKeys.promptsAll });
        say(ASK_ANSWERS, "prompts.form.created");
        const { id } = answer.prompt;
        guard.leave(() => router.replace(`/ask/p/${id}`));
      } catch (error) {
        showRefusal(formApi, error, PROMPT_FIELD_OF_REASON, "ask");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const guard = useUnsavedGuard(useStore(form.store, (state) => !state.isDefaultValue));
  const { text, emoji } = useStore(form.store, (state) => state.values);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <KeyboardAwareScrollView
        testID="new-prompt"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
      >
        <SentFields sending={submitting}>
          <View className="flex-row items-start gap-3">
            <Pressable
              testID="prompt-emoji"
              accessibilityRole="button"
              accessibilityLabel={t("prompts.form.emoji")}
              onPress={() => setPicking(true)}
              className="size-14 items-center justify-center rounded-2xl bg-sun"
              style={sticker(colors, "sm")}
            >
              <Text className="text-3xl">{emoji}</Text>
            </Pressable>
            <View className="flex-1">
              <form.AppField name="text" validators={{ onChange: promptRule }}>
                {(field) => (
                  <field.TextField
                    labelHidden
                    namespace="ask"
                    testID="prompt-text"
                    label={t("prompts.form.text")}
                    placeholder={t("prompts.form.textPlaceholder")}
                    hint={`${charCount(text.trim())} / ${PROMPT_MAX}`}
                    multiline
                  />
                )}
              </form.AppField>
            </View>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {ideas.map((idea) => (
              <Pressable
                key={idea}
                accessibilityRole="button"
                onPress={() => form.setFieldValue("text", idea)}
                className="rounded-full bg-surface-2 px-3 py-1.5"
              >
                <Text className="text-sm font-bold text-ink-soft">{idea}</Text>
              </Pressable>
            ))}
          </View>
          <form.AppField name="duration">
            {(field) => (
              <field.Field label={t("prompts.form.duration")}>
                {(duration: PromptDuration, change) => (
                  <ChoiceChips
                    wrap
                    testID="prompt-duration"
                    label={t("prompts.form.duration")}
                    options={(Object.keys(PROMPT_DURATIONS) as PromptDuration[]).map((key) => ({
                      value: key,
                      label: t(`prompts.form.durations.${key}`),
                    }))}
                    value={duration}
                    onChange={change}
                  />
                )}
              </field.Field>
            )}
          </form.AppField>
        </SentFields>
        <form.AppForm>
          <form.SubmitButton testID="prompt-submit" block size="lg">
            {t("prompts.form.submit")}
          </form.SubmitButton>
        </form.AppForm>
      </KeyboardAwareScrollView>
      <EmojiPicker
        visible={picking}
        onPick={(code) => {
          // A prompt's emoji is a character: custom emoji (`:name:`) are for posts.
          if (!code.startsWith(":")) form.setFieldValue("emoji", code);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </SafeAreaView>
  );
}
