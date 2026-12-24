import { AuthLayout } from "#/components/auth-layout";
import { useTranslation } from "#/lib/use-translation";
import { BirthdateQuestion } from "./birthdate-question";

/** The question itself (see `BirthdateGate`). */
export function BirthdateScreen({ onLater }: { onLater: () => void }) {
  const { t } = useTranslation("settings");
  return (
    <AuthLayout title={t("birthdate.title")} lead={t("birthdate.lead")}>
      <BirthdateQuestion onLater={onLater} />
    </AuthLayout>
  );
}
