import { useStore } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { currentPasswordRule, DELETION_FIELD_OF_REASON } from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { CalendarClock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { refuseFields, useAppForm, useSubmitting } from "#/components/form";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { adoptMe } from "./data";

const DAY_MS = 24 * 3600 * 1000;

/** When the account will be erased, and the way to keep it after all. */
export function DeletionScheduled({ me }: { me: identity.Me }) {
  const { t, i18n } = useTranslation("settings");
  const cancel = useMutation({
    mutationFn: () =>
      asAccount(async (account) => {
        await account.api.service(identity.AccountService).cancelAccountDeletion({});
        return adoptMe(account, { ...me, deletionScheduledAt: undefined });
      }),
    onSuccess: (kept) => {
      if (kept) say(SETTINGS_ANSWERS, "data.deletion.cancelled");
    },
  });
  const scheduled = toDate(me.deletionScheduledAt);
  if (!scheduled) return null;
  const daysLeft = Math.max(0, Math.ceil((scheduled.getTime() - Date.now()) / DAY_MS));
  return (
    <View className="gap-3">
      <View testID="deletion-scheduled" className="flex-row gap-3 rounded-3xl bg-sun p-4">
        <CalendarClock size={24} color={INK_ON_BRIGHT} />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-black" style={{ color: INK_ON_BRIGHT }}>
            {t("data.deletion.scheduled", {
              date: formatDate(i18n.language, scheduled, "dateLong"),
            })}
          </Text>
          <Text className="text-sm leading-relaxed" style={{ color: INK_ON_BRIGHT }}>
            {t("data.deletion.scheduledBody", { count: daysLeft })}
          </Text>
        </View>
      </View>
      <FormError>
        {cancel.error ? errorMessage(cancel.error, { namespace: "settings" }) : undefined}
      </FormError>
      <Button
        testID="deletion-cancel"
        variant="lime"
        block
        loading={cancel.isPending}
        onPress={() => cancel.mutate()}
      >
        {t("data.deletion.cancel")}
      </Button>
    </View>
  );
}

/**
 * Deleting the account. A request only schedules it: the account is erased after the grace
 * period, and can be kept by cancelling before that.
 */
export function DeletionSection({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [asking, setAsking] = useState(false);
  const scheduled = me.deletionScheduledAt !== undefined;
  return (
    <Section
      title={t("data.deletion.title")}
      lead={scheduled ? undefined : t("data.deletion.lead")}
    >
      <View className="p-4">
        {scheduled ? (
          <DeletionScheduled me={me} />
        ) : (
          <Button testID="deletion-start" variant="danger" onPress={() => setAsking(true)}>
            {t("data.deletion.start")}
          </Button>
        )}
      </View>
      {/* Mounted anew each time: a password typed and thought better of does not stay. */}
      {asking && !scheduled && <DeletionSheet me={me} onClose={() => setAsking(false)} />}
    </Section>
  );
}

/** Asks for the reason, the password and the handle, then schedules the deletion. */
function DeletionSheet({ me, onClose }: { me: identity.Me; onClose(): void }) {
  const { t } = useTranslation("settings");
  const handle = me.user?.handle ?? "";
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { reason: "", password: "", typedHandle: "" },
    onSubmit: async ({ value, formApi }) => {
      setRefused(undefined);
      try {
        const done = await asAccount(async (account) => {
          const response = await account.api
            .service(identity.AccountService)
            .requestAccountDeletion({
              currentPassword: value.password,
              reason: value.reason.trim(),
            });
          return adoptMe(account, { ...me, deletionScheduledAt: response.deletionScheduledAt });
        });
        if (!done) return;
        onClose();
        say(SETTINGS_ANSWERS, "data.deletion.requested");
      } catch (error) {
        setRefused(refuseFields(formApi, error, DELETION_FIELD_OF_REASON, "settings"));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  // Typing the handle makes sure this is the account the person means to delete.
  const confirmed = useStore(
    form.store,
    ({ values }) =>
      values.typedHandle.trim().replace(/^@/, "").toLowerCase() === handle.toLowerCase(),
  );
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
                {t("data.deletion.confirm")}
              </form.SubmitButton>
            </form.AppForm>
            <Button
              testID="deletion-keep"
              variant="ghost"
              block
              disabled={submitting}
              onPress={onClose}
            >
              {t("data.deletion.keep")}
            </Button>
          </>
        }
      >
        <View className="gap-1">
          <Heading lead={t("data.deletion.dialogLead")}>{t("data.deletion.dialogTitle")}</Heading>
        </View>
        <View className="gap-1 rounded-2xl bg-surface-2 p-4">
          {(["grace", "everything", "handle", "elsewhere"] as const).map((point) => (
            <Text key={point} className="text-sm leading-relaxed text-ink">
              ・{t(`data.deletion.points.${point}`)}
            </Text>
          ))}
        </View>
        <form.AppField name="reason">
          {(field) => (
            <field.TextField
              testID="deletion-reason"
              label={t("data.deletion.reason")}
              placeholder={t("data.deletion.reasonPlaceholder")}
              // The server keeps the first 500 characters.
              maxLength={500}
              multiline
            />
          )}
        </form.AppField>
        {me.hasPassword && (
          <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
            {(field) => (
              <field.TextField
                namespace="settings"
                testID="deletion-password"
                label={t("account.password.current")}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
              />
            )}
          </form.AppField>
        )}
        <form.AppField name="typedHandle">
          {(field) => (
            <field.TextField
              testID="deletion-handle"
              label={t("data.deletion.typeHandle", { handle })}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect={false}
            />
          )}
        </form.AppField>
        <FormError>{refused}</FormError>
      </FormScrollView>
    </Sheet>
  );
}
