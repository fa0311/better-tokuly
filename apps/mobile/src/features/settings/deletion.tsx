import { useStore } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { identity, type Timestamp, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { onClockCorrected } from "@tokuly/core/server/clock";
import { currentPasswordRule, DELETION_FIELD_OF_REASON } from "@tokuly/core/session/rules";
import {
  DELETION_POINTS,
  DELETION_SAID,
  type Deletion,
  deletionDaysLeft,
  namesAccount,
} from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { CalendarClock } from "lucide-react-native";
import { useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { refuseFields, useAppForm, useSubmitting } from "#/components/form";
import { KeepsHeight } from "#/components/keeps-height";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { adoptMe } from "./data";

/** The signed-in account's deletion. */
export function useDeletion(me: identity.Me): Deletion {
  const { t } = useTranslation("settings");
  return {
    handle: me.user?.handle ?? "",
    hasPassword: me.hasPassword,
    scheduledAt: me.deletionScheduledAt,
    word: (key, values = {}) => t(`data.deletion.${key}`, values),
    errors: "settings",
    ask: (given) =>
      asAccount(async (account) => {
        const { deletionScheduledAt } = await account.api
          .service(identity.AccountService)
          .requestAccountDeletion(given);
        return adoptMe(account, { ...me, deletionScheduledAt });
      }),
    keep: () =>
      asAccount(async (account) => {
        await account.api.service(identity.AccountService).cancelAccountDeletion({});
        return adoptMe(account, { ...me, deletionScheduledAt: undefined });
      }),
    say: (done) => say(SETTINGS_ANSWERS, DELETION_SAID[done]),
  };
}

/** When the account will be erased, and the way to keep it after all. */
export function DeletionScheduled({
  deletion,
  scheduledAt,
}: {
  deletion: Deletion;
  scheduledAt: Timestamp;
}) {
  const { i18n } = useTranslation("settings");
  const { word, keep, errors } = deletion;
  const cancel = useMutation({
    mutationFn: keep,
    onSuccess: (kept) => {
      if (kept) deletion.say?.("cancelled");
    },
  });
  const count = useSyncExternalStore(onClockCorrected, () => deletionDaysLeft(scheduledAt));
  return (
    <View className="gap-3">
      <View testID="deletion-scheduled" className="flex-row gap-3 rounded-3xl bg-sun p-4">
        <CalendarClock size={24} color={INK_ON_BRIGHT} />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-black" style={{ color: INK_ON_BRIGHT }}>
            {word("scheduled", {
              date: formatDate(i18n.language, toDate(scheduledAt), "dateLong") ?? "",
            })}
          </Text>
          <Text className="text-sm leading-relaxed" style={{ color: INK_ON_BRIGHT }}>
            {word("scheduledBody", { count })}
          </Text>
        </View>
      </View>
      <FormError>
        {cancel.error ? errorMessage(cancel.error, { namespace: errors }) : undefined}
      </FormError>
      <Button
        testID="deletion-cancel"
        variant="lime"
        block
        loading={cancel.isPending}
        onPress={() => cancel.mutate()}
      >
        {word("cancel")}
      </Button>
    </View>
  );
}

/**
 * Deleting the account. A request only schedules it: the account is erased after the grace
 * period, and can be kept by cancelling before that.
 */
export function DeletionSection({ deletion }: { deletion: Deletion }) {
  const { word, scheduledAt } = deletion;
  const [asking, setAsking] = useState(false);
  return (
    <KeepsHeight testID="deletion-section" tall={scheduledAt !== undefined}>
      <Section title={word("title")} lead={scheduledAt ? undefined : word("lead")}>
        <View className="p-4">
          {scheduledAt ? (
            <DeletionScheduled deletion={deletion} scheduledAt={scheduledAt} />
          ) : (
            <Button testID="deletion-start" variant="danger" onPress={() => setAsking(true)}>
              {word("start")}
            </Button>
          )}
        </View>
        {/* Mounted anew each time: a password typed and thought better of does not stay. */}
        {asking && !scheduledAt && (
          <DeletionSheet deletion={deletion} onClose={() => setAsking(false)} />
        )}
      </Section>
    </KeepsHeight>
  );
}

/** The signed-in account's. */
export function OwnDeletionSection({ me }: { me: identity.Me }) {
  return <DeletionSection deletion={useDeletion(me)} />;
}

/** Asks for the reason, the password and the handle (`passwordOnly`: for that alone), then schedules the deletion. */
export function DeletionSheet({
  deletion,
  passwordOnly = false,
  onClose,
}: {
  deletion: Deletion;
  passwordOnly?: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("settings");
  const { handle, word, errors } = deletion;
  const [refused, setRefused] = useState<string>();
  // Typing the handle makes sure this is the account the person means to delete.
  const meant = (typed: string) => passwordOnly || namesAccount(deletion, typed);
  const form = useAppForm({
    defaultValues: { reason: "", password: "", typedHandle: "" },
    onSubmit: async ({ value, formApi }) => {
      // The keyboard's own key is there before the button can be pressed.
      if (!meant(value.typedHandle)) return;
      setRefused(undefined);
      try {
        const asked = await deletion.ask({
          currentPassword: value.password,
          reason: value.reason.trim(),
        });
        if (!asked) return;
        onClose();
        deletion.say?.("requested");
      } catch (error) {
        setRefused(refuseFields(formApi, error, DELETION_FIELD_OF_REASON, errors));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const confirmed = useStore(form.store, ({ values }) => meant(values.typedHandle));
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="deletion-sheet">
      <FormScrollView
        contentContainerClassName="gap-4 px-4 pt-2 pb-6"
        footer={
          <>
            <form.AppForm>
              <form.SubmitButton
                testID="deletion-confirm"
                variant="danger"
                block
                disabled={!confirmed}
              >
                {word("confirm")}
              </form.SubmitButton>
            </form.AppForm>
            <Button
              testID="deletion-keep"
              variant="ghost"
              block
              disabled={submitting}
              onPress={onClose}
            >
              {word("keep")}
            </Button>
          </>
        }
      >
        <View className="gap-1">
          <Heading lead={word("dialogLead")}>{word("dialogTitle")}</Heading>
        </View>
        <View className="gap-1 rounded-2xl bg-surface-2 p-4">
          {DELETION_POINTS.map((point) => (
            <Text key={point} className="text-sm leading-relaxed text-ink">
              ・{word(`points.${point}`)}
            </Text>
          ))}
        </View>
        {!passwordOnly && (
          <form.AppField name="reason">
            {(field) => (
              <field.TextField
                testID="deletion-reason"
                label={word("reason")}
                placeholder={word("reasonPlaceholder")}
                // The server keeps the first 500 characters.
                maxLength={500}
                multiline
              />
            )}
          </form.AppField>
        )}
        {deletion.hasPassword && (
          <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
            {(field) => (
              <field.TextField
                kind="password"
                reveals
                namespace={errors}
                testID="deletion-password"
                {...(passwordOnly ? { sends: true } : { next: "typedHandle" })}
                label={t("account.password.current")}
              />
            )}
          </form.AppField>
        )}
        {!passwordOnly && (
          <form.AppField name="typedHandle">
            {(field) => (
              <field.TextField
                kind="handle"
                testID="deletion-handle"
                sends
                label={word("typeHandle", { handle })}
              />
            )}
          </form.AppField>
        )}
        <FormError>{refused}</FormError>
      </FormScrollView>
    </Sheet>
  );
}
