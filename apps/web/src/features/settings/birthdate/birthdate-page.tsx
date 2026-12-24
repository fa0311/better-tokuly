import { LoadFailed } from "#/components/ui/load-failed";
import { Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { Group, SettingsPage } from "../shell/settings-page";
import { BirthdateChange, useBirthdate } from "./birthdate-change";
import { BirthdateQuestion } from "./birthdate-question";

/** `/settings/birthdate`: the date on the account, and the way to change it. */
export function BirthdatePage() {
  const { t } = useTranslation("settings");
  const me = useMe();
  const birthdate = useBirthdate();
  if (!me) return null;
  const state = birthdate.data;
  return (
    <SettingsPage
      title={t("birthdate.change.title")}
      back="/settings/profile"
      waitFor={[birthdate]}
    >
      {!state ? (
        birthdate.isError ? (
          <LoadFailed error={birthdate.error} retry={() => birthdate.refetch()} />
        ) : (
          <Skeleton className="h-40" />
        )
      ) : state.birthdate ? (
        <BirthdateChange me={me} state={state} />
      ) : (
        <Group title={t("birthdate.title")} lead={t("birthdate.lead")}>
          <BirthdateQuestion />
        </Group>
      )}
    </SettingsPage>
  );
}
