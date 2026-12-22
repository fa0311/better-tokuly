import { LogOut } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { Page, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { useDeviceAccounts } from "#/features/session/device-accounts";
import { signOut, signOutDevice } from "#/features/session/session";
import { useMe } from "#/features/session/store";
import { useOnAppActive } from "#/lib/app-state";
import { useTheme } from "#/lib/theme";
import { refreshMe } from "./data";
import { ExportSection } from "./data-export";
import { DeletionSection } from "./deletion";

/**
 * Taking the account's data along, signing out, and leaving for good (`/settings/data` of the
 * web). The account is read again when the screen opens and when the app comes back: a deletion
 * may have been asked for or cancelled elsewhere.
 */
export function DataScreen() {
  const me = useMe();
  const refresh = () => {
    const account = currentAccount();
    if (account) void refreshMe(account);
  };
  useEffect(refresh, []);
  useOnAppActive(refresh);
  if (!me) return null;
  return (
    <Page testID="data-screen">
      <ExportSection me={me} />
      <SignOutSection />
      <DeletionSection me={me} />
    </Page>
  );
}

type Leaving = "here" | "device" | "everywhere";

function SignOutSection() {
  const { t } = useTranslation("settings");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const accounts = useDeviceAccounts().data?.accounts ?? [];
  // The screen goes with the account: `leaving` is only ever left by the app starting over.
  const [leaving, setLeaving] = useState<Leaving>();

  const leave = async (how: Leaving) => {
    setLeaving(how);
    if (how === "device") return signOutDevice();
    const { everywherePending } = await signOut(how === "everywhere");
    // Offline, the other devices are signed out later: the person is told, not left to assume.
    if (everywherePending) toast(tm("settings.signOutAllPending"));
  };

  return (
    <Section title={t("data.signOut.title")} lead={t("data.signOut.lead")}>
      <View className="gap-3 p-4">
        <Button
          testID="data-sign-out"
          variant="secondary"
          block
          icon={<LogOut size={18} color={colors.ink} />}
          loading={leaving === "here"}
          disabled={leaving !== undefined}
          onPress={() =>
            void confirm({
              title: tm("settings.signOut"),
              description: tm("settings.signOutConfirm"),
              confirmLabel: tm("settings.signOut"),
              danger: true,
              onConfirm: () => void leave("here"),
            })
          }
        >
          {t("data.signOut.here")}
        </Button>
        {accounts.length > 1 && (
          <Button
            testID="data-sign-out-device"
            variant="secondary"
            block
            icon={<LogOut size={18} color={colors.ink} />}
            loading={leaving === "device"}
            disabled={leaving !== undefined}
            onPress={() =>
              void confirm({
                title: tm("settings.signOut"),
                description: tm("settings.signOutDeviceConfirm"),
                confirmLabel: tm("settings.signOut"),
                danger: true,
                onConfirm: () => void leave("device"),
              })
            }
          >
            {tm("settings.signOutDevice")}
          </Button>
        )}
        <Button
          testID="data-sign-out-everywhere"
          variant="ghost"
          tint="danger"
          block
          loading={leaving === "everywhere"}
          disabled={leaving !== undefined}
          onPress={() =>
            void confirm({
              title: t("data.signOut.everywhereTitle"),
              description: t("data.signOut.everywhereBody"),
              confirmLabel: t("data.signOut.everywhereConfirm"),
              danger: true,
              onConfirm: () => void leave("everywhere"),
            })
          }
        >
          {t("data.signOut.everywhere")}
        </Button>
      </View>
    </Section>
  );
}
