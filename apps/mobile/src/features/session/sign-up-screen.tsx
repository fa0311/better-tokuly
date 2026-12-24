import { identity } from "@tokuly/api";
import { todayYmd } from "@tokuly/core/plans";
import { withChallenge } from "@tokuly/core/session/challenge";
import { SIGN_UP_FIELD_OF_REASON, signUpRules } from "@tokuly/core/session/sign-up";
import { router } from "expo-router";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { refuseFields, useAppForm } from "#/components/form";
import { Page } from "#/components/page";
import { FormError } from "#/components/text-field";
import { startFirstRun } from "#/features/settings/first-run";
import { authClient } from "#/lib/api";
import { LEGAL_DOCUMENTS, type LegalDocument, openLegal } from "#/lib/legal";
import { clientInfo, deviceZone } from "#/platform/device";
import { useAuthCapabilities } from "./auth-capabilities";
import { HandleField, useHandleValidators } from "./handle-field";
import { NewPasswordField } from "./new-password-field";
import { enterAccount } from "./session";

/**
 * Who may sign up on this server; unspecified until it has said so (the form
 * shows as for an open server meanwhile, and the server refuses what it does
 * not take).
 */
function useRegistration(): identity.Registration {
  return useAuthCapabilities()?.registration ?? identity.Registration.UNSPECIFIED;
}

/**
 * A new account (`add`: beside the one in use). `inviteCode` counts the sign-up as an intro;
 * where the server takes sign-ups by invitation only it is asked for.
 */
export function SignUpScreen({
  add = false,
  inviteCode = "",
}: {
  add?: boolean;
  inviteCode?: string;
}) {
  const { t } = useTranslation(["auth", "mobile"]);
  const registration = useRegistration();
  const invited = registration === identity.Registration.INVITE_ONLY;
  const [error, setError] = useState<string>();
  const handle = useHandleValidators();
  const { displayName: nameRule, ...rules } = signUpRules(todayYmd(deviceZone()));

  const form = useAppForm({
    defaultValues: {
      displayName: "",
      handle: "",
      email: "",
      password: "",
      birthdate: "",
      acceptTerms: false,
      inviteCode,
    },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        const client = await clientInfo();
        const response = await withChallenge(
          (challengeResponse) =>
            authClient().signUp({
              ...value,
              email: value.email.trim(),
              inviteCode: value.inviteCode.trim() || inviteCode,
              addAccount: add,
              challengeResponse,
              client,
            }),
          () => authClient().getChallenge({}),
        );
        // A new account sees the first run before the app.
        const userId = response.me?.user?.id;
        if (userId) startFirstRun(userId);
        await enterAccount(response);
      } catch (e) {
        setError(refuseFields(formApi, e, SIGN_UP_FIELD_OF_REASON, "accounts"));
      }
    },
  });

  const legal = (name: LegalDocument) => (
    <Text
      testID={`sign-up-terms-${name}`}
      accessibilityRole="link"
      className="font-black underline"
      onPress={() => openLegal(name)}
    />
  );
  const toSignIn = `${t("signUp.haveAccount")} ${t("signUp.toSignIn")}`;

  return (
    <Page testID="sign-up-screen">
      <Text className="text-2xl font-black text-ink">{t("signUp.title")}</Text>
      {registration === identity.Registration.CLOSED && (
        <Text
          testID="sign-up-closed"
          accessibilityRole="alert"
          className="rounded-control bg-brand-soft px-4 py-3 text-sm font-bold text-ink"
        >
          {t("signUp.closed")}
        </Text>
      )}
      <form.AppForm>
        {invited && (
          <form.AppField name="inviteCode" validators={{ onChange: rules.inviteCode }}>
            {(field) => (
              <field.TextField
                namespace="accounts"
                testID="sign-up-invite-code"
                label={t("signUp.inviteCode")}
                hint={t("signUp.inviteCodeHint")}
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          </form.AppField>
        )}
        <form.AppField name="displayName" validators={{ onChange: nameRule }}>
          {(field) => (
            <field.TextField
              namespace="accounts"
              testID="sign-up-display-name"
              label={t("signUp.displayName")}
              hint={t("signUp.displayNameHint")}
              autoComplete="name"
            />
          )}
        </form.AppField>
        <form.AppField name="handle" validators={handle.validators}>
          {() => (
            <HandleField
              namespace="accounts"
              testID="sign-up-handle"
              label={t("signUp.handle")}
              hint={t("signUp.handleHint")}
              availableHint={t("signUp.handleAvailable")}
              available={handle.available}
              autoComplete="username"
              textContentType="username"
              importantForAutofill="yes"
            />
          )}
        </form.AppField>
        <form.AppField name="email" validators={{ onChange: rules.email }}>
          {(field) => (
            <field.TextField
              namespace="accounts"
              testID="sign-up-email"
              label={t("signUp.email")}
              hint={t("signUp.emailHint")}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              importantForAutofill="yes"
            />
          )}
        </form.AppField>
        <form.Subscribe selector={({ values }) => values}>
          {(owner) => (
            <form.AppField name="password" validators={{ onChange: rules.password }}>
              {() => (
                <NewPasswordField
                  namespace="accounts"
                  testID="sign-up-password"
                  label={t("signUp.password")}
                  owner={owner}
                />
              )}
            </form.AppField>
          )}
        </form.Subscribe>
        <form.AppField name="birthdate" validators={{ onChange: rules.birthdate }}>
          {(field) => (
            <field.Birthdate
              namespace="accounts"
              testID="sign-up-birthdate"
              label={t("signUp.birthdate")}
              hint={t("signUp.birthdateHint")}
            />
          )}
        </form.AppField>
        <form.AppField name="acceptTerms" validators={{ onChange: rules.acceptTerms }}>
          {(field) => (
            <field.Checkbox
              namespace="accounts"
              testID="sign-up-terms"
              label={t("signUp.terms").replace(/<[^>]+>/g, "")}
            >
              {(toggle) => (
                <Text className="flex-1 text-sm font-bold leading-6 text-ink" onPress={toggle}>
                  <Trans
                    t={t}
                    i18nKey="signUp.terms"
                    components={{ terms: legal("terms"), rules: legal("rules") }}
                  />
                </Text>
              )}
            </field.Checkbox>
          )}
        </form.AppField>
        <FormError testID="sign-up-problem">{error}</FormError>
        <form.SubmitButton testID="sign-up-submit" size="lg" block>
          {t("signUp.submit")}
        </form.SubmitButton>
      </form.AppForm>
      {!add && (
        <Button
          testID="sign-up-to-sign-in"
          variant="ghost"
          onPress={() => router.replace("/sign-in")}
        >
          {toSignIn}
        </Button>
      )}
      <View className="flex-row flex-wrap justify-center gap-x-4">
        {LEGAL_DOCUMENTS.map((name) => (
          <Text
            key={name}
            testID={`sign-up-legal-${name}`}
            accessibilityRole="link"
            className="py-3 text-sm text-ink-soft underline"
            onPress={() => openLegal(name)}
          >
            {t(`settings:sections.${name}.title`)}
          </Text>
        ))}
      </View>
    </Page>
  );
}
