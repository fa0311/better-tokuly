import type { identity } from "@tokuly/api";
import { asksToVerifyEmail, watchEmailVerification } from "@tokuly/core/session";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { Page } from "#/components/page";
import { toast } from "#/components/toast";
import { signOut } from "#/features/session/session";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { EmailSection } from "./account/email-section";

/**
 * On a server that asks for a confirmed address first, an account that has
 * yet to confirm its sees only the way to do that, in place of the app
 * (`children`, background work included). The server lets such a session do
 * nothing else. The link opens in the browser: the app asks again when it
 * comes back to the front.
 */
export function VerifyEmailGate({ children }: { children: ReactNode }) {
  const me = useMe();
  const held = asksToVerifyEmail(me);
  useEffect(
    () =>
      watchEmailVerification(
        held,
        () => api().session.refresh(),
        (wake) => {
          const subscription = AppState.addEventListener("change", (state) => {
            if (state === "active") wake();
          });
          return () => subscription.remove();
        },
      ),
    [held],
  );
  if (!me || !held) return children;
  return <VerifyEmail me={me} />;
}

function VerifyEmail({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [checking, setChecking] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // A refresh brings the account as the server sees it now: the gate lets it in by itself.
  async function check() {
    const account = api();
    const { session } = account;
    setChecking(true);
    const { answered, error } = await session.renew().then(
      (answered) => ({ answered, error: undefined }),
      (error: unknown) => ({ answered: false, error }),
    );
    setChecking(false);
    if (api() !== account) return;
    const now = session.state;
    if (now.status === "signedIn" && now.me.emailVerificationRequired)
      if (answered)
        // Without an answer nobody knows whether it is confirmed by now.
        say(SETTINGS_ANSWERS, "verifyEmail.notYet");
      else toast.error(errorMessage(error));
  }

  return (
    // No header above it: the gate stands in for the whole stack.
    <SafeAreaView edges={["top"]} className="flex-1 bg-bg">
      <Page testID="verify-email-screen">
        <Text className="pt-4 text-center text-6xl" accessibilityElementsHidden>
          ✉️
        </Text>
        <Text className="text-2xl font-black text-ink">{t("verifyEmail.title")}</Text>
        <Text className="text-sm leading-relaxed text-ink-soft">{t("verifyEmail.lead")}</Text>
        <EmailSection me={me} />
        <Button testID="verify-email-check" block loading={checking} onPress={check}>
          {t("verifyEmail.check")}
        </Button>
        <Button
          testID="verify-email-sign-out"
          variant="ghost"
          block
          loading={leaving}
          onPress={() => {
            setLeaving(true);
            void signOut();
          }}
        >
          {t("verifyEmail.signOut")}
        </Button>
      </Page>
    </SafeAreaView>
  );
}
