import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import {
  checkPoll,
  POLL_DURATION_DEFAULT,
  POLL_DURATIONS,
  POLL_RULES,
  type PollProblem,
  storePoll,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field, FieldRow, FormError } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

/**
 * Starts a poll on a stream: a question, two to five options, how long it runs. For the streamer
 * and the channel's moderators; mounted for one poll, it starts empty for the next.
 */
export function PollSheet({ streamId, onClose }: { streamId: string; onClose(): void }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const problem = (kind: PollProblem | undefined, max: number) =>
    kind === "tooLong" ? t("poll.tooLong", { max }) : kind ? t(`poll.${kind}`) : undefined;
  const create = useMutation({
    mutationFn: (asked: { question: string; options: string[]; durationSeconds: number }) =>
      asAccount((account) =>
        account.api.service(live.LivePollService).createPoll({ streamId, ...asked }),
      ),
    onSuccess: (answer) => {
      onClose();
      if (!answer) return;
      storePoll(queryClient, answer.poll);
      say(LIVE_ANSWERS, "poll.created");
    },
  });
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { question: "", options: ["", ""], duration: POLL_DURATION_DEFAULT as number },
    onSubmit: async ({ value, formApi }) => {
      const { question, options } = checkPoll(value.question, value.options);
      setRefused(undefined);
      try {
        await create.mutateAsync({ question, options, durationSeconds: value.duration });
      } catch (error) {
        setRefused(refuseFields(formApi, error, {}, "live"));
      }
    },
  });
  const { question, options } = useStore(form.store, (state) => state.values);
  const { submitting: busy } = useSubmitting(form);
  // The server's rules (graphemes, repeated options), checked as the streamer types.
  const { ready } = checkPoll(question, options);
  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="poll-sheet">
      <FormScrollView contentContainerClassName="gap-4 px-4 pt-1 pb-4">
        <View className="gap-1">
          <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
            {t("poll.createTitle")}
          </Text>
          <Text className="text-center text-sm text-ink-soft">{t("poll.createLead")}</Text>
        </View>
        <SentFields sending={busy}>
          <form.AppField
            name="question"
            validators={{
              onChange: ({ value }) =>
                problem(checkPoll(value, []).questionProblem, POLL_RULES.maxQuestion),
            }}
          >
            {(field) => (
              <field.TextField
                live
                testID="poll-question"
                editable={!busy}
                label={t("poll.question")}
              />
            )}
          </form.AppField>
          {options.map((_, index) => (
            <FieldRow key={index}>
              <View className="min-w-0 flex-1">
                <form.AppField
                  name={`options[${index}]`}
                  validators={{
                    // The one of two that says the same follows the other's changes.
                    onChangeListenTo: options.flatMap((_, other) =>
                      other === index ? [] : [`options[${other}]` as const],
                    ),
                    onChange: ({ fieldApi }) =>
                      problem(
                        checkPoll("", fieldApi.form.state.values.options).optionProblems[index],
                        POLL_RULES.maxOption,
                      ),
                  }}
                >
                  {(field) => (
                    <field.TextField
                      live
                      testID={`poll-option-text-${index + 1}`}
                      editable={!busy}
                      label={t("poll.option", { number: index + 1 })}
                    />
                  )}
                </form.AppField>
              </View>
              {options.length > POLL_RULES.minOptions && (
                <View className="pb-1">
                  <IconButton
                    testID={`poll-option-remove-${index + 1}`}
                    icon={<X size={18} color={colors["ink-soft"]} />}
                    label={t("poll.removeOption", { number: index + 1 })}
                    onPress={() => void form.removeFieldValue("options", index)}
                  />
                </View>
              )}
            </FieldRow>
          ))}
          {options.length < POLL_RULES.maxOptions && (
            <View className="items-start">
              <Button
                testID="poll-option-add"
                variant="ghost"
                size="sm"
                icon={<Plus size={16} color={colors.ink} />}
                onPress={() => form.pushFieldValue("options", "")}
              >
                {t("poll.addOption")}
              </Button>
            </View>
          )}
          <Field label={t("poll.duration")}>
            <form.AppField name="duration">
              {(field) => (
                <field.Control>
                  {(duration: number, change) => (
                    <ChoiceChips
                      testID="poll-for"
                      label={t("poll.duration")}
                      value={duration}
                      onChange={change}
                      options={POLL_DURATIONS.map((seconds) => ({
                        value: seconds,
                        label:
                          seconds < 60
                            ? t("poll.seconds", { count: seconds })
                            : t("poll.minutes", { count: seconds / 60 }),
                      }))}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </Field>
        </SentFields>
        <FormError testID="poll-error">{refused}</FormError>
        <form.AppForm>
          <form.SubmitButton testID="poll-start" block disabled={!ready}>
            {t("poll.start")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
    </Sheet>
  );
}
