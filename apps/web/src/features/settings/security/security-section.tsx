import { MonitorSmartphone } from "lucide-react";
import { Row } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useFreshMe } from "../data";
import { SettingsPage } from "../shell/settings-page";
import { PasskeysCard } from "./passkeys-card";
import { RecentSecurityEvents } from "./security-log";
import { SessionsCard } from "./sessions-card";
import { TotpCard } from "./totp-card";

/** How the account is protected: passkeys, two-step verification, devices, the log. */
export function SecuritySection() {
  const { t } = useTranslation("settings");
  const me = useMe();
  useFreshMe();
  if (!me) return null;
  return (
    <SettingsPage title={t("sections.security.title")}>
      <PasskeysCard me={me} />
      <TotpCard me={me} />
      <SessionsCard />
      <Row
        card
        className="mt-7"
        leading={
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-lime text-[#17122b]">
            <MonitorSmartphone className="size-5" />
          </span>
        }
        title={t("security.device.linkTitle")}
        note={t("security.device.linkHint")}
        link={{ to: "/settings/security/device" }}
      />
      <RecentSecurityEvents />
    </SettingsPage>
  );
}
