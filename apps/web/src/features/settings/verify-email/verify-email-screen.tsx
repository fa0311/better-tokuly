import type { identity } from "@tokuly/api";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useState } from "react";
import { toast } from "sonner";
import { AuthLayout } from "#/components/auth-layout";
import { Button } from "#/components/ui/button";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { signOut } from "#/stores/session";
import { EmailCard } from "../account/email-card";

/** What an account that has yet to confirm its address sees in place of the app (see `VerifyEmailGate`). */
export function VerifyEmailScreen({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [checking, setChecking] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // A refresh brings the account as the server sees it now: the gate lets it in by itself.
  const check = async () => {
    setChecking(true);
    const { answered, error } = await api()
      .session.renew()
      .then(
        (answered) => ({ answered, error: undefined }),
        (error: unknown) => ({ answered: false, error }),
      );
    setChecking(false);
    const now = api().session.state;
    if (now.status === "signedIn" && now.me.emailVerificationRequired)
      if (answered)
        // Without an answer nobody knows whether it is confirmed by now.
        say(SETTINGS_ANSWERS, "verifyEmail.notYet");
      else toast.error(errorMessage(error));
  };

  return (
    <AuthLayout title={t("verifyEmail.title")} lead={t("verifyEmail.lead")}>
      <div className="flex flex-col gap-4" data-testid="verify-email">
        <p className="text-center text-6xl" aria-hidden>
          ✉️
        </p>
        <EmailCard me={me} />
        <Button block loading={checking} onClick={check} data-testid="verify-email-check">
          {t("verifyEmail.check")}
        </Button>
        <Button
          variant="ghost"
          block
          loading={leaving}
          onClick={() => {
            setLeaving(true);
            void signOut();
          }}
        >
          {t("verifyEmail.signOut")}
        </Button>
      </div>
    </AuthLayout>
  );
}
