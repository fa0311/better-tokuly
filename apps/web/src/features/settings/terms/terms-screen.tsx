import { useState } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { Button } from "#/components/ui/button";
import { LegalLinks } from "#/features/legal";
import { accountClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { adoptMe } from "../data";

/** The question itself (see `TermsGate`). */
export function TermsScreen() {
  const { t } = useTranslation("settings");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function agree() {
    setBusy(true);
    setError(undefined);
    try {
      adoptMe((await accountClient().agreeToTerms({})).me);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={t("terms.title")} lead={t("terms.lead")}>
      <div className="flex flex-col gap-4">
        <LegalLinks newTab />
        {error && (
          <p
            role="alert"
            className="rounded-2xl bg-danger/10 px-4 py-3 text-sm font-bold text-danger"
          >
            {error}
          </p>
        )}
        <Button size="lg" block loading={busy} onClick={() => void agree()}>
          {t("terms.agree")}
        </Button>
      </div>
    </AuthLayout>
  );
}
