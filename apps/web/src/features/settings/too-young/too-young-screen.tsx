import type { identity } from "@tokuly/api";
import { useState } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { Button } from "#/components/ui/button";
import { useTranslation } from "#/lib/use-translation";
import { signOut } from "#/stores/session";
import { DeletionDialog, DeletionScheduled } from "../your-data/deletion-card";

/** What an account under 13 sees in place of the app (see `TooYoungGate`). */
export function TooYoungScreen({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [deleting, setDeleting] = useState(false);
  const [leaving, setLeaving] = useState(false);

  return (
    <AuthLayout title={t("tooYoung.title")} lead={t("tooYoung.lead")}>
      <div className="flex flex-col gap-4" data-testid="too-young">
        <p className="text-center text-6xl" aria-hidden>
          🎂
        </p>
        <p className="text-center text-xs text-ink-soft">{t("tooYoung.birthdate")}</p>
        {me.deletionScheduledAt ? (
          <DeletionScheduled me={me} />
        ) : (
          <>
            <p className="text-sm leading-relaxed">{t("tooYoung.deleteLead")}</p>
            <Button variant="danger" block onClick={() => setDeleting(true)}>
              {t("data.deletion.start")}
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          block
          loading={leaving}
          onClick={() => {
            setLeaving(true);
            void signOut();
          }}
        >
          {t("tooYoung.signOut")}
        </Button>
      </div>
      {deleting && <DeletionDialog me={me} onClose={() => setDeleting(false)} />}
    </AuthLayout>
  );
}
