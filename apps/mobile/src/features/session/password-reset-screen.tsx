import { withChallenge } from "@tokuly/core/session/challenge";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { useAppForm } from "#/components/form";
import { Page } from "#/components/page";
import { goBack } from "#/components/screen-header";
import { FormError } from "#/components/text-field";
import { authClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

/**
 * Asking for the mail that sets a new password, as on the web. The link in it opens the web, where
 * the new password is chosen: the mail may be read on another device.
 */
export function PasswordResetScreen() {
  const { t } = useTranslation("auth");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();
  // The address is not checked here: the server's answer says what is wrong.
  const form = useAppForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      setError(undefined);
      try {
        await withChallenge(
          (challengeResponse) =>
            authClient().requestPasswordReset({ email: value.email.trim(), challengeResponse }),
          () => authClient().getChallenge({}),
        );
        setSent(true);
      } catch (refusal) {
        setError(errorMessage(refusal));
      }
    },
  });
  if (sent)
    return (
      <Page testID="password-reset-sent">
        <Heading level={1}>{t("reset.requestDone")}</Heading>
        <View className="items-center gap-5 pt-2">
          <Text className="text-6xl">📮</Text>
          <Button testID="password-reset-back" center size="lg" onPress={() => goBack("/sign-in")}>
            {t("signIn.submit")}
          </Button>
        </View>
      </Page>
    );
  return (
    <Page testID="password-reset-screen">
      <Heading level={1}>{t("reset.requestTitle")}</Heading>
      <Text className="text-sm text-ink-soft">{t("reset.requestLead")}</Text>
      <form.AppField name="email">
        {(field) => (
          <field.TextField
            kind="email"
            testID="password-reset-email"
            label={t("signUp.email")}
            sends
          />
        )}
      </form.AppField>
      <FormError testID="password-reset-problem">{error}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="password-reset-submit" size="lg" block>
          {t("reset.requestSubmit")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
