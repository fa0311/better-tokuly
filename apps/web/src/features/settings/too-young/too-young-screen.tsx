import type { identity } from "@tokuly/api";
import { useState } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { Skeleton } from "#/components/ui/page";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { signOut } from "#/stores/session";
import { BirthdateChange, useBirthdate } from "../birthdate/birthdate-change";
import { DeletionDialog, DeletionScheduled } from "../your-data/deletion-card";

/** What an account under the minimum age sees in place of the app (see `TooYoungGate`). */
export function TooYoungScreen({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [deleting, setDeleting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [correcting, setCorrecting] = useState(false);

  if (correcting) return <Correcting me={me} onBack={() => setCorrecting(false)} />;

  return (
    <AuthLayout
      title={t("tooYoung.title", { age: me.minAge })}
      lead={t("tooYoung.lead", { age: me.minAge })}
    >
      <div className="flex flex-col gap-4" data-testid="too-young">
        <p className="text-center text-6xl" aria-hidden>
          🎂
        </p>
        <Button variant="secondary" block onClick={() => setCorrecting(true)}>
          {t("tooYoung.correct")}
        </Button>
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

/** The birthdate itself, for whoever mistyped it: the one page of the settings such an account reaches. */
function Correcting({ me, onBack }: { me: identity.Me; onBack(): void }) {
  const { t } = useTranslation("settings");
  const birthdate = useBirthdate();
  return (
    <AuthLayout title={t("birthdate.change.title")}>
      <div data-testid="too-young-birthdate">
        {birthdate.data ? (
          <BirthdateChange me={me} state={birthdate.data} />
        ) : readFailed(birthdate) ? (
          <LoadFailed error={birthdate.error} retry={() => birthdate.refetch()} />
        ) : (
          <Skeleton className="h-64" />
        )}
        <Button variant="ghost" block className="mt-4" onClick={onBack}>
          {t("tooYoung.back")}
        </Button>
      </div>
    </AuthLayout>
  );
}
