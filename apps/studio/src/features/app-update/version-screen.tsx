import { useQueryClient } from "@tanstack/react-query";
import { checkServer, type VersionMismatch } from "@tokuly/api";
import { ownName } from "@tokuly/core/hosts";
import { RELEASES_URL } from "@tokuly/core/server";
import { Download, RefreshCw, Server } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Toaster, toast } from "sonner";
import { Button } from "#/components/button";
import { ServerScreen } from "#/features/server/server-screen";
import { api } from "#/lib/api";
import { APP_VERSION, SERVER_URL } from "#/lib/config";
import { openInBrowser } from "#/lib/desktop";
import { realtime } from "#/lib/realtime";

/**
 * Over the whole studio while it and the server speak different versions of the API: no call of it
 * goes out then (`VersionGate`). Says which of the two has to be updated and what to do. What was
 * open stays under it, with what was typed, for when the server is updated.
 */
export function VersionScreen({ mismatch }: { mismatch: VersionMismatch }) {
  const { t } = useTranslation("common");
  const queryClient = useQueryClient();
  const dialog = useRef<HTMLDialogElement>(null);
  const [asking, setAsking] = useState(false);
  const [choosing, setChoosing] = useState(false);
  // The browser's own modal: nothing behind it can be reached, by a pointer or the keyboard.
  useEffect(() => dialog.current?.showModal(), []);

  const askAgain = async () => {
    setAsking(true);
    const check = await checkServer(SERVER_URL);
    setAsking(false);
    if (check === "ok") {
      api.versionGate.open();
      const { session } = api;
      // A start it refused left nobody signed in, with the token kept.
      if (session.state.status === "signedOut" && session.state.resumable) await session.refresh();
      if (session.state.status === "signedIn") realtime.start();
      void queryClient.invalidateQueries();
      return;
    }
    // It went past the studio meanwhile: now it is the studio that has to be updated.
    if (check === "CLIENT_OUTDATED") api.versionGate.close(check);
    toast(
      t(check === "unreachable" || check === "notTokuly" ? "errors:network" : `errors:${check}`),
    );
  };

  const old = mismatch === "CLIENT_OUTDATED";
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => event.preventDefault()}
      aria-labelledby="version-title"
      data-testid="version-screen"
      className="m-0 h-full max-h-none w-full max-w-none bg-bg text-ink"
    >
      {choosing ? (
        <ServerScreen onBack={() => setChoosing(false)} />
      ) : (
        <div className="grid h-full place-items-center overflow-y-auto p-6">
          <div className="sticker flex w-full max-w-md flex-col items-center gap-4 rounded-card bg-surface p-7 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand text-on-brand">
              {old ? <Download className="size-6" /> : <RefreshCw className="size-6" />}
            </span>
            <h1 id="version-title" className="text-2xl leading-snug font-black">
              {t(old ? "version.oldAppTitle" : "version.oldServerTitle")}
            </h1>
            <p className="leading-relaxed text-ink-soft">
              {old
                ? t("version.oldAppBody")
                : t("version.oldServerAppBody", { server: ownName(new URL(SERVER_URL).host) })}
            </p>
            {old && (
              <p className="text-sm text-ink-soft">
                {t("version.installed", { version: APP_VERSION })}
              </p>
            )}
            {old ? (
              <Button icon={<Download />} onClick={() => void openInBrowser(RELEASES_URL)}>
                {t("version.getNew")}
              </Button>
            ) : (
              <Button icon={<RefreshCw />} loading={asking} onClick={() => void askAgain()}>
                {t("version.retry")}
              </Button>
            )}
            <Button variant="ghost" size="sm" icon={<Server />} onClick={() => setChoosing(true)}>
              {t("version.otherServer")}
            </Button>
          </div>
        </div>
      )}
      {/* The window's own toasts are under a modal dialog. */}
      <Toaster position="bottom-center" richColors />
    </dialog>
  );
}
