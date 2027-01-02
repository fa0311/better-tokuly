import { useNavigate } from "@tanstack/react-router";
import { SIGN_OUT } from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { signOut as signOutOfApp, useMe } from "#/stores/session";
import { useFreshMe } from "../data";
import { Group, SettingsPage } from "../shell/settings-page";
import { OwnDeletionCard } from "./deletion-card";
import { ExportCard } from "./export-card";

/** Taking your data with you, leaving for good, and signing out. */
export function DataSection() {
  const { t } = useTranslation("settings");
  const me = useMe();
  useFreshMe();
  if (!me) return null;
  return (
    <SettingsPage title={t("sections.data.title")}>
      <ExportCard me={me} />
      <SignOutCard />
      <OwnDeletionCard me={me} />
    </SettingsPage>
  );
}

function SignOutCard() {
  const { t } = useTranslation("settings");
  const navigate = useNavigate();
  const [busy, setBusy] = useState<"here" | "everywhere" | "browser" | null>(null);
  const [asking, setAsking] = useState<"here" | "everywhere" | "browser" | null>(null);

  const signOut = async (everywhere: boolean) => {
    setBusy(everywhere ? "everywhere" : "here");
    const ended = await signOutOfApp(everywhere);
    // Here it is done either way; elsewhere it is not yet.
    if (everywhere && !ended) say(SETTINGS_ANSWERS, "data.signOut.everywherePending");
    await navigate({ to: "/" });
  };
  // A shared computer: every account of this browser, switched-away ones included.
  const signOutBrowser = async () => {
    setBusy("browser");
    await signOutOfApp(false, true);
    await navigate({ to: "/" });
  };

  return (
    <Group title={t("data.signOut.title")} lead={t("data.signOut.lead")}>
      <div className="flex flex-col gap-3">
        <Button
          block
          variant="secondary"
          icon={<LogOut className="size-4" />}
          loading={busy === "here"}
          sending={busy !== null}
          onClick={() => setAsking("here")}
        >
          {t("data.signOut.here")}
        </Button>
        <Button
          block
          variant="secondary"
          icon={<LogOut className="size-4" />}
          loading={busy === "browser"}
          sending={busy !== null}
          onClick={() => setAsking("browser")}
        >
          {t("data.signOut.browser")}
        </Button>
        <Button
          block
          variant="ghost"
          className="text-danger"
          sending={busy !== null}
          onClick={() => setAsking("everywhere")}
        >
          {t("data.signOut.everywhere")}
        </Button>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t("data.signOut.browserHint")}</p>
      <ConfirmDialog
        open={asking === "here" || asking === "browser"}
        onOpenChange={() => setAsking(null)}
        title={t("home.signOut")}
        description={asking === "browser" ? t("data.signOut.browserAsk") : t(SIGN_OUT.ask)}
        confirmLabel={t("home.signOut")}
        danger
        send={() => (asking === "browser" ? signOutBrowser() : signOut(false))}
      />
      <ConfirmDialog
        open={asking === "everywhere"}
        onOpenChange={() => setAsking(null)}
        title={t("data.signOut.everywhereTitle")}
        description={t("data.signOut.everywhereBody")}
        confirmLabel={t("data.signOut.everywhereConfirm")}
        danger
        send={() => signOut(true)}
      />
    </Group>
  );
}
