import { identity } from "@tokuly/api";
import * as WebBrowser from "expo-web-browser";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { ErrorNote, Page } from "#/components/page";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";

/** The operator's documents, by their page on the web and their name in `mobile:settings`. */
const DOCUMENTS = [
  ["terms", "/terms"],
  ["privacyPolicy", "/privacy"],
  ["rules", "/rules"],
] as const;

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
        <Text className="pt-4 text-2xl font-black text-ink">{t("settings:terms.title")}</Text>
        <Text className="text-sm leading-relaxed text-ink-soft">{t("settings:terms.lead")}</Text>
        <View className="gap-1">
          {DOCUMENTS.map(([key, path]) => (
            <Pressable
              key={key}
              testID={`terms-${key}`}
              accessibilityRole="link"
              onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}${path}`)}
              className="min-h-11 justify-center"
            >
              <Text className="text-base font-bold text-ink underline">
                {t(`mobile:settings.${key}`)}
              </Text>
            </Pressable>
          ))}
        </View>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button testID="terms-agree" size="lg" block loading={busy} onPress={() => void agree()}>
          {t("settings:terms.agree")}
        </Button>
      </Page>
    </SafeAreaView>
  );
}
