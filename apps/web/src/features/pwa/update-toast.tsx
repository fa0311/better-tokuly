import { useEffect } from "react";
import { offerReload } from "#/components/update-toast";
import { useVersionNotice } from "#/lib/deploy";
import { useTranslation } from "#/lib/use-translation";
import { pageIsBehind, useWorker } from "./service-worker";

/**
 * While a newer version waits, a toast offers to switch to it: "update" reloads into the new
 * version, "later" leaves the running one alone (the settings page keeps offering the update). A
 * page the server refuses already says more than that (`VersionToast`).
 */
export function useUpdateToast(): void {
  // Waiting for the go-ahead, or already switched to from another tab: either way this page is behind.
  const updateReady = useWorker(pageIsBehind);
  useEffect(() => {
    // Once behind, the page stays behind until it reloads: nothing here takes the offer back. (Sonner
    // dismisses over two frames, which a tab in the background gets much later: a dismissal made
    // before there was an offer would remove the one that has come since.)
    if (updateReady && !useVersionNotice.getState().mismatch) offerReload(useWords);
  }, [updateReady]);
}

function useWords() {
  const { t } = useTranslation("pwa");
  return { text: t("update.toast"), reload: t("update.reload"), later: t("update.later") };
}
