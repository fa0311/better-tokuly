import { useQuery } from "@tanstack/react-query";
import { REFUSED } from "@tokuly/core/actions";
import { SIGN_OUT } from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { LogOut } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { Page, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { accountsOnDevice, currentAccount } from "#/features/session/account";
import { signOut, signOutDevice } from "#/features/session/session";
import { useMe } from "#/features/session/store";
import { useOnAppActive } from "#/lib/app-state";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { refreshMe } from "./data";
import { ExportSection } from "./data-export";
import { OwnDeletionSection } from "./deletion";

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
      <OwnDeletionSection me={me} />
    </Page>
  );
}

type Leaving = "here" | "device" | "everywhere";

function SignOutSection() {
  const { t } = useTranslation("settings");
  const { colors } = useTheme();
  // From the phone's own storage, not the server's list: signing them all out works offline too.
  const held = useQuery({
    queryKey: ["session", "held-accounts"],
    queryFn: async () => (await accountsOnDevice())?.size ?? 0,
    networkMode: "always",
    staleTime: 0,
  });
  // The screen goes with the account: `leaving` ends with the app starting over, or a failure.
  const [leaving, setLeaving] = useState<Leaving>();

  const leave = async (how: Leaving) => {
    setLeaving(how);
    try {
      if (how === "device") return await signOutDevice();
      const { everywherePending } = await signOut(how === "everywhere");
      // Offline, the other devices are signed out later: the person is told, not left to assume.
      if (everywherePending) say(SETTINGS_ANSWERS, "data.signOut.everywherePending");
    } catch (error) {
      // The phone refused to write its storage: still signed in, and told so.
      toast.error(errorMessage(error));
      setLeaving(undefined);
      return REFUSED;
    }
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
              title: t("home.signOut"),
              description: t(SIGN_OUT.ask),
              confirmLabel: t("home.signOut"),
              danger: true,
              send: () => leave("here"),
            })
          }
        >
          {t("data.signOut.here")}
        </Button>
        {(held.data ?? 1) > 1 && (
          <Button
            testID="data-sign-out-device"
            variant="secondary"
            block
            icon={<LogOut size={18} color={colors.ink} />}
            loading={leaving === "device"}
            disabled={leaving !== undefined}
            onPress={() =>
              void confirm({
                title: t("home.signOut"),
                description: t("data.signOut.deviceAsk"),
                confirmLabel: t("home.signOut"),
                danger: true,
                send: () => leave("device"),
              })
            }
          >
            {t("data.signOut.device")}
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
              send: () => leave("everywhere"),
            })
          }
        >
          {t("data.signOut.everywhere")}
        </Button>
      </View>
    </Section>
  );
}
