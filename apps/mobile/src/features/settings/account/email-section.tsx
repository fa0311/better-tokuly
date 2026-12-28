import { useMutation } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { emailSpelling, ownAccount } from "@tokuly/core/hosts";
import { currentPasswordRule, EMAIL_FIELD_OF_REASON, emailRule } from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { BadgeCheck, MailWarning } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { refuseFields, useAppForm, useSubmitting } from "#/components/form";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT } from "#/lib/theme";

/** The sign-in email: whether it is verified, sending the verification mail again, changing it. */
export function EmailSection({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [changing, setChanging] = useState(false);
  // A requested change only applies once the new address is verified.
  const [pending, setPending] = useState<string | null>(null);
  const resend = useMutation({
    mutationFn: () =>
      asAccount((account) =>
        account.api.service(identity.AuthService).requestEmailVerification({}),
      ),
    onSuccess: (sent) => {
      if (sent)
        say(SETTINGS_ANSWERS, "account.email.verificationSent", { email: ownAccount(me.email) });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });
  const Icon = me.emailVerified ? BadgeCheck : MailWarning;
  return (
    <Section title={t("account.email.title")}>
      <View className="gap-3 p-4">
        <Text testID="account-email" selectable className="text-lg font-black text-ink">
          {ownAccount(me.email)}
        </Text>
        <View
          className={`flex-row items-center gap-1.5 self-start rounded-full px-3 py-1 ${me.emailVerified ? "bg-mint" : "bg-sun"}`}
        >
          <Icon size={14} color={INK_ON_BRIGHT} />
          <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
            {me.emailVerified ? t("account.email.verified") : t("account.email.unverified")}
          </Text>
        </View>
        {!me.emailVerified && (
          <Text className="text-sm text-ink-soft">{t("account.email.unverifiedLead")}</Text>
        )}
        {pending && pending !== me.email && (
          <Text
            accessibilityRole="alert"
            className="rounded-control bg-brand-soft px-4 py-3 text-sm font-bold text-ink"
          >
            {t("account.email.changePending", { email: ownAccount(pending) })}
          </Text>
        )}
        <View className="flex-row flex-wrap gap-2">
          {!me.emailVerified && (
            <Button
              testID="account-email-resend"
              size="sm"
              variant="lime"
              loading={resend.isPending}
              onPress={() => resend.mutate()}
            >
              {t("account.email.resend")}
            </Button>
          )}
          <Button
            testID="account-email-change"
            size="sm"
            variant="secondary"
            onPress={() => setChanging(true)}
          >
            {t("account.email.change")}
          </Button>
        </View>
      </View>
      <ChangeEmailSheet
        visible={changing}
        hasPassword={me.hasPassword}
        onClose={() => setChanging(false)}
        onRequested={(email) => {
          setPending(email);
          setChanging(false);
        }}
      />
    </Section>
  );
}

function ChangeEmailSheet({
  visible,
  hasPassword,
  onClose,
  onRequested,
}: {
  visible: boolean;
  hasPassword: boolean;
  onClose(): void;
  onRequested(email: string): void;
}) {
  const { t } = useTranslation(["settings", "common"]);
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value, formApi }) => {
      const newEmail = value.email.trim();
      setRefused(undefined);
      try {
        const sent = await asAccount((account) =>
          account.api
            .service(identity.AccountService)
            .changeEmail({ newEmail, currentPassword: value.password }),
        );
        if (!sent) return;
        say(SETTINGS_ANSWERS, "account.email.changeSent");
        formApi.reset();
        onRequested(emailSpelling(newEmail) ?? newEmail);
      } catch (error) {
        setRefused(refuseFields(formApi, error, EMAIL_FIELD_OF_REASON, "settings"));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <Sheet visible={visible} onClose={onClose} testID="account-email-sheet">
      <FormScrollView contentContainerClassName="gap-4 px-4 pt-2 pb-6">
        <Text className="text-lg font-black text-ink">
          {t("settings:account.email.changeTitle")}
        </Text>
        <Text className="text-sm text-ink-soft">{t("settings:account.email.changeLead")}</Text>
        <form.AppField name="email" validators={{ onChange: emailRule }}>
          {(field) => (
            <field.TextField
              namespace="settings"
              testID="account-new-email"
              label={t("settings:account.email.newEmail")}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
            />
          )}
        </form.AppField>
        {hasPassword && (
          <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
            {(field) => (
              <field.TextField
                namespace="settings"
                testID="account-email-password"
                label={t("settings:account.password.current")}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
              />
            )}
          </form.AppField>
        )}
        <FormError>{refused}</FormError>
        <View className="flex-row justify-end gap-2">
          <Button variant="ghost" onPress={onClose} disabled={submitting}>
            {t("common:actions.cancel")}
          </Button>
          <form.AppForm>
            <form.SubmitButton testID="account-email-submit">
              {t("settings:account.email.changeSubmit")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      </FormScrollView>
    </Sheet>
  );
}
