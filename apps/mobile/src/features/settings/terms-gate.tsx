import { identity } from "@tokuly/api";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Page } from "#/components/page";
import { FormError } from "#/components/text-field";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { LEGAL_DOCUMENTS, openLegal } from "#/lib/legal";

/**
 * When the operator has raised the terms' version since the account agreed
 * (`Me.terms_agreement_required`), asks once to agree again in place of the
 * screens (`children`): the pages open in the in-app browser, and one button
 * agrees.
 */
export function TermsGate({ children }: { children: ReactNode }) {
  const me = useMe();
  if (!me?.termsAgreementRequired) return children;
  return <TermsPrompt />;
}

function TermsPrompt() {
  const { t } = useTranslation(["settings", "mobile"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function agree() {
    const account = api();
    setBusy(true);
    setError(null);
    try {
      const response = await account.service(identity.AccountService).agreeToTerms({});
      if (response.me) account.session.updateMe(response.me);
    } catch (e) {
      setError(errorMessage(e, { namespace: "settings" }));
      setBusy(false);
    }
  }

  return (
    // No header above it: the gate stands in for the whole stack.
    <SafeAreaView edges={["top"]} className="flex-1 bg-bg">
      <Page testID="terms-screen">
        <View className="pt-4">
          <Heading level={1} lead={t("settings:terms.lead")}>
            {t("settings:terms.title")}
          </Heading>
        </View>
        <View className="gap-1">
          {LEGAL_DOCUMENTS.map((key) => (
            <Pressable
              key={key}
              testID={`terms-${key}`}
              accessibilityRole="link"
              onPress={() => openLegal(key)}
              className="min-h-11 justify-center"
            >
              <Text className="text-base font-bold text-ink underline">
                {t(`settings:sections.${key}.title`)}
              </Text>
            </Pressable>
          ))}
        </View>
        <FormError>{error}</FormError>
        <Button testID="terms-agree" size="lg" block loading={busy} onPress={() => void agree()}>
          {t("settings:terms.agree")}
        </Button>
      </Page>
    </SafeAreaView>
  );
}
