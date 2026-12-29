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
import { DeletionCard } from "./deletion-card";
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
      <DeletionCard me={me} />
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
      {/* One under the other, each free to wrap: the longer one is wider than a phone. */}
      <div className="flex flex-col items-start gap-2">
        <Button
          size="sm"
          variant="secondary"
          icon={<LogOut className="size-4" />}
          loading={busy === "here"}
          disabled={busy !== null}
          onClick={() => setAsking("here")}
        >
          {t("data.signOut.here")}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          icon={<LogOut className="size-4" />}
          loading={busy === "browser"}
          disabled={busy !== null}
          onClick={() => setAsking("browser")}
          className="h-auto min-h-11 max-w-full whitespace-normal py-2 text-left"
        >
          {t("data.signOut.browser")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-danger"
          disabled={busy !== null}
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
        loading={busy !== null}
        onConfirm={() => void (asking === "browser" ? signOutBrowser() : signOut(false))}
      />
      <ConfirmDialog
        open={asking === "everywhere"}
        onOpenChange={() => setAsking(null)}
        title={t("data.signOut.everywhereTitle")}
        description={t("data.signOut.everywhereBody")}
        confirmLabel={t("data.signOut.everywhereConfirm")}
        danger
        loading={busy === "everywhere"}
        onConfirm={() => void signOut(true)}
      />
    </Group>
  );
}
