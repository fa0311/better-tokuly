import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, live } from "@tokuly/api";
import { RESTRICT_DURATIONS, RESTRICT_REASON_LENGTH, rereadRestricted } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { RESTRICT_FIELD_OF_REASON, restrictReasonRule } from "@tokuly/core/live/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { ChoiceChips } from "#/components/choice-chips";
import { refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field, FormError } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";

/**
 * Times a person out of a channel's chats, or bans them for good. For the streamer and the
 * channel's moderators; mounted for one person, it starts fresh for the next.
 */
export function RestrictSheet({
  channelId,
  user,
  onClose,
}: {
  channelId: string;
  user: common.UserSummary;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const restrict = useMutation({
    mutationFn: (asked: { durationSeconds: number; reason: string; deleteMessages: boolean }) =>
      asAccount((account) =>
        account.api
          .service(live.LiveChatService)
          .restrictChatUser({ channelId, userId: user.id, ...asked }),
      ),
    onSuccess: (answer, asked) => {
      onClose();
      if (!answer) return;
      say(LIVE_ANSWERS, asked.durationSeconds === 0 ? "moderation.banned" : "moderation.timedOut", {
        name: nameOf({ user }),
      });
      rereadRestricted(queryClient, channelId);
    },
  });
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { seconds: 600 as number, reason: "", deleteMessages: false },
    onSubmit: async ({ value, formApi }) => {
      setRefused(undefined);
      try {
        await restrict.mutateAsync({
          durationSeconds: value.seconds,
          reason: value.reason.trim(),
          deleteMessages: value.deleteMessages,
        });
      } catch (error) {
        setRefused(refuseFields(formApi, error, RESTRICT_FIELD_OF_REASON, "live"));
      }
    },
  });
  const ban = useStore(form.store, (state) => state.values.seconds === 0);
  const { submitting } = useSubmitting(form);
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="restrict-sheet">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          <form.AppForm>
            <form.SubmitButton testID="restrict-send" block variant="danger">
              {t(ban ? "moderation.ban" : "moderation.timeout")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <View className="gap-1">
          <Heading level={3} centered>
            {t("moderation.restrictTitle", { name: nameOf({ user }) })}
          </Heading>
          <Text className="text-center text-sm text-ink-soft">{t("moderation.restrictLead")}</Text>
        </View>
        {/* What the sheet shows while the answer is on its way is what was sent: nothing changes then. */}
        <SentFields sending={submitting}>
          <Field label={t("moderation.durationLabel")}>
            <form.AppField name="seconds">
              {(field) => (
                <field.Control>
                  {(seconds: number, change) => (
                    <ChoiceChips
                      wrap
                      testID="restrict-for"
                      label={t("moderation.durationLabel")}
                      value={seconds}
                      onChange={change}
                      options={RESTRICT_DURATIONS.map((option) => ({
                        value: option.seconds,
                        label: t(`moderation.duration.${option.key}`),
                      }))}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </Field>
          <form.AppField name="reason" validators={{ onChange: restrictReasonRule }}>
            {(field) => (
              <field.TextField
                namespace="live"
                testID="restrict-reason"
                editable={!submitting}
                label={t("moderation.reason")}
                hint={t("moderation.reasonHint")}
                maxLength={RESTRICT_REASON_LENGTH}
              />
            )}
          </form.AppField>
          <Section onSheet>
            <form.AppField name="deleteMessages">
              {(field) => (
                <field.Control>
                  {(value: boolean, change) => (
                    <SwitchRow
                      testID="restrict-delete"
                      label={t("moderation.deleteMessages")}
                      hint={t("moderation.deleteMessagesHint")}
                      value={value}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </Section>
        </SentFields>
        <FormError testID="restrict-error">{refused}</FormError>
      </FormScrollView>
    </Sheet>
  );
}
