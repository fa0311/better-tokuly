import { appealTokenOf } from "@tokuly/core/decisions";
import { withChallenge } from "@tokuly/core/session/challenge";
import { SIGN_IN_FIELD_OF_REASON, totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { KeyRound } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { refuseFields, submitForm, useAppForm, useSubmitting } from "#/components/form";
import { Page } from "#/components/page";
import { FormError } from "#/components/text-field";
import { SuspendedAccount } from "#/features/decisions/suspended-account";
import { authClient } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { clientInfo } from "#/platform/device";
import { askForPasskey } from "#/platform/passkeys";
import { usePasskeysHere } from "./passkeys";
import { enterAccount } from "./session";

/**
 * Sign-in with a handle or e-mail and the password, then the second factor
 * when the account has one; or with a passkey, where this server lets the app use them. `add`: beside the account in use (it is parked). `next`: where the
 * app goes on as that account. A suspended account finds the decision about it here instead.
 */
export function SignInScreen({ add = false, next }: { add?: boolean; next?: string }) {
  const { t } = useTranslation("auth");
  const { t: ta } = useTranslation("accounts");
  const { t: tm } = useTranslation("mobile");
  const { t: te } = useTranslation("errors");
  const { colors } = useTheme();
  const [needsTotp, setNeedsTotp] = useState(false);
  const [error, setError] = useState<string>();
  const [appealToken, setAppealToken] = useState<string>();

  const passkeys = usePasskeysHere();
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const refusedAs = (refusal: unknown, say: () => string | undefined) => {
    // A suspended account finds the decision about it here, whichever way it showed whose it is.
    const token = appealTokenOf(refusal);
    if (token) setAppealToken(token);
    else setError(say());
  };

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
        refusedAs(refusal, () =>
          refuseFields(formApi, refusal, SIGN_IN_FIELD_OF_REASON, "accounts"),
        );
      }
    },
  });
  const { submitting } = useSubmitting(form);

  /** The phone's own sheet instead of the password; the server counts it as the second factor too. */
  const signInWithPasskey = async () => {
    setError(undefined);
    setPasskeyBusy(true);
    try {
      const begun = await authClient().beginPasskeySignIn({});
      const given = await askForPasskey(begun.optionsJson);
      if ("why" in given) {
        if (given.why === "noneHere") setError(tm("passkeys.noneHere"));
        else if (given.why === "expired") setError(te("PASSKEY_EXPIRED"));
        // The person's own decision is no error.
        else if (given.why !== "closed") setError(te("PASSKEY_FAILED"));
        return;
      }
      const response = await authClient().finishPasskeySignIn({
        challengeId: begun.challengeId,
        credentialJson: given.credentialJson,
        addAccount: add,
        client: await clientInfo(),
      });
      await enterAccount(response, next);
    } catch (refusal) {
      refusedAs(refusal, () => errorMessage(refusal, { namespace: "accounts" }));
    } finally {
      setPasskeyBusy(false);
    }
  };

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
        <form.SubmitButton testID="sign-in-submit" size="lg" block disabled={passkeyBusy}>
          {t("signIn.submit")}
        </form.SubmitButton>
      </form.AppForm>
      {!needsTotp && (
        // As on the web: a forgotten password is reset there (the mail's link opens it), and
        // whoever has no account yet goes on to sign up. Adding an account offers neither.
        // Drawn once it is known whether a passkey can be used here, so that nothing moves.
        <View
          pointerEvents={passkeys ? "auto" : "none"}
          className={`items-center gap-1 ${passkeys ? "" : "opacity-0"}`}
        >
          {passkeys === "app" && (
            <Button
              block
              testID="sign-in-passkey"
              variant="secondary"
              icon={<KeyRound size={18} color={colors.ink} />}
              loading={passkeyBusy}
              disabled={submitting}
              onPress={() => void signInWithPasskey()}
            >
              {t("signIn.passkey")}
            </Button>
          )}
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
