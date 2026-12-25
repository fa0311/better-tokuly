import { appealTokenOf } from "@tokuly/core/decisions";
import { withChallenge } from "@tokuly/core/session/challenge";
import { SIGN_IN_FIELD_OF_REASON, totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { refuseFields, submitForm, useAppForm } from "#/components/form";
import { Page } from "#/components/page";
import { FormError } from "#/components/text-field";
import { SuspendedAccount } from "#/features/decisions/suspended-account";
import { authClient } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { clientInfo } from "#/platform/device";
import { enterAccount } from "./session";

/**
 * Sign-in with a handle or e-mail and the password, then the second factor
 * when the account has one. `add`: beside the account in use (it is parked). `next`: where the
 * app goes on as that account. A suspended account finds the decision about it here instead.
 */
export function SignInScreen({ add = false, next }: { add?: boolean; next?: string }) {
  const { t } = useTranslation("auth");
  const { t: ta } = useTranslation("accounts");
  const [needsTotp, setNeedsTotp] = useState(false);
  const [error, setError] = useState<string>();
  const [appealToken, setAppealToken] = useState<string>();

  const toSignUp = `${t("signIn.noAccount")} ${t("signIn.toSignUp")}`;

  // Which of two fields was wrong is not said (`INVALID_CREDENTIALS`): it shows under the form.
  const form = useAppForm({
    defaultValues: { identifier: "", password: "", totpCode: "" },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        const client = await clientInfo();
        // After repeated failures the server wants a challenge answered first.
        const response = await withChallenge(
          (challengeResponse) =>
            authClient().signIn({
              identifier: value.identifier.trim(),
              password: value.password,
              totpCode: value.totpCode.trim(),
              addAccount: add,
              challengeResponse,
              client,
            }),
          () => authClient().getChallenge({}),
        );
        if (response.mfaRequired) return setNeedsTotp(true);
        await enterAccount(response, next);
      } catch (refusal) {
        const token = appealTokenOf(refusal);
        if (token) setAppealToken(token);
        else setError(refuseFields(formApi, refusal, SIGN_IN_FIELD_OF_REASON, "accounts"));
      }
    },
  });

  if (appealToken)
    return (
      <SuspendedAccount
        appealToken={appealToken}
        onBack={() => {
          setAppealToken(undefined);
          setNeedsTotp(false);
          form.setFieldValue("totpCode", "");
        }}
      />
    );

  return (
    <Page testID="sign-in-screen">
      <Text className="text-2xl font-black text-ink">
        {needsTotp ? t("signIn.totpTitle") : add ? ta("addTitle") : t("signIn.title")}
      </Text>
      {(needsTotp || add) && (
        <Text className="text-sm text-ink-soft">
          {needsTotp ? t("signIn.totpHint") : ta("addLead")}
        </Text>
      )}
      {needsTotp ? (
        <form.AppField name="totpCode" validators={{ onChange: totpOrRecoveryCodeRule }}>
          {(field) => (
            <field.TextField
              namespace="accounts"
              testID="sign-in-totp"
              label={t("signIn.totpCode")}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              autoFocus
            />
          )}
        </form.AppField>
      ) : (
        <>
          <form.AppField
            name="identifier"
            validators={{
              onChange: ({ value }) => (value.trim() ? undefined : t("signIn.identifierRequired")),
            }}
          >
            {(field) => (
              <field.TextField
                testID="sign-in-identifier"
                label={t("signIn.identifier")}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                importantForAutofill="yes"
              />
            )}
          </form.AppField>
          <form.AppField
            name="password"
            validators={{
              // Not trimmed: a password may begin or end with a space.
              onChange: ({ value }) => (value ? undefined : t("signIn.passwordRequired")),
            }}
          >
            {(field) => (
              <field.TextField
                testID="sign-in-password"
                label={t("signIn.password")}
                secureTextEntry
                autoComplete="current-password"
                textContentType="password"
                importantForAutofill="yes"
                onSubmitEditing={() => void submitForm(form)}
              />
            )}
          </form.AppField>
        </>
      )}
      <FormError testID="sign-in-problem">{error}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="sign-in-submit" size="lg" block>
          {t("signIn.submit")}
        </form.SubmitButton>
      </form.AppForm>
      {!needsTotp && (
        // As on the web: a forgotten password is reset there (the mail's link opens it), and
        // whoever has no account yet goes on to sign up. Adding an account offers neither.
        <View className="items-center gap-1">
          <Button
            center
            testID="sign-in-forgot"
            variant="ghost"
            onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/reset-password`)}
          >
            {t("signIn.forgot")}
          </Button>
          {!add && (
            <Button
              center
              testID="sign-in-to-sign-up"
              variant="ghost"
              onPress={() => router.replace("/sign-up")}
            >
              {toSignUp}
            </Button>
          )}
        </View>
      )}
    </Page>
  );
}
