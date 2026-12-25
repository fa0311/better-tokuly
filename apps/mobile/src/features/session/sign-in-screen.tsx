import { appealTokenOf } from "@tokuly/core/decisions";
import { withChallenge } from "@tokuly/core/session/challenge";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Page } from "#/components/page";
import { FormError, TextField } from "#/components/text-field";
import { SuspendedAccount } from "#/features/decisions/suspended-account";
import { authClient } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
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
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [needsTotp, setNeedsTotp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [appealToken, setAppealToken] = useState<string>();

  const toSignUp = `${t("signIn.noAccount")} ${t("signIn.toSignUp")}`;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const client = await clientInfo();
      // After repeated failures the server wants a challenge answered first.
      const response = await withChallenge(
        (challengeResponse) =>
          authClient().signIn({
            identifier: identifier.trim(),
            password,
            totpCode: totpCode.trim(),
            addAccount: add,
            challengeResponse,
            client,
          }),
        () => authClient().getChallenge({}),
      );
      if (response.mfaRequired) {
        setNeedsTotp(true);
        return;
      }
      await enterAccount(response, next);
    } catch (e) {
      const token = appealTokenOf(e);
      if (token) setAppealToken(token);
      else setError(errorMessage(e, { namespace: "accounts" }));
    } finally {
      setBusy(false);
    }
  }

  if (appealToken)
    return (
      <SuspendedAccount
        appealToken={appealToken}
        onBack={() => {
          setAppealToken(undefined);
          setNeedsTotp(false);
          setTotpCode("");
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
        <TextField
          testID="sign-in-totp"
          label={t("signIn.totpCode")}
          value={totpCode}
          onChangeText={setTotpCode}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          autoFocus
        />
      ) : (
        <>
          <TextField
            testID="sign-in-identifier"
            label={t("signIn.identifier")}
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            importantForAutofill="yes"
          />
          <TextField
            testID="sign-in-password"
            label={t("signIn.password")}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            importantForAutofill="yes"
            onSubmitEditing={submit}
          />
        </>
      )}
      <FormError testID="sign-in-problem">{error}</FormError>
      <Button
        testID="sign-in-submit"
        size="lg"
        block
        loading={busy}
        disabled={needsTotp ? !totpCode.trim() : !identifier.trim() || !password}
        onPress={submit}
      >
        {t("signIn.submit")}
      </Button>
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
