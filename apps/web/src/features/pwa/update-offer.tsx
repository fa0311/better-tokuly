import { useEffect } from "react";
import { offerReload } from "#/components/reload-offer";
import { versionNotice } from "#/lib/deploy";
import { useTranslation } from "#/lib/use-translation";
import { pageIsBehind, useWorker } from "./service-worker";

/**
 * While a newer version waits, a card offers to switch to it: "update" reloads into the new
 * version, "later" leaves the running one alone (the settings page keeps offering the update). A
 * page the server refuses already says more than that (`ReloadOffer`).
 */
export function useUpdateOffer(): void {
  // Waiting for the go-ahead, or already switched to from another tab: either way this page is behind.
  const updateReady = useWorker(pageIsBehind);
  useEffect(() => {
    // Once behind, the page stays behind until it reloads: nothing here takes the offer back.
    if (updateReady && !versionNotice.getState().mismatch) offerReload(useWords);
  }, [updateReady]);
}

function useWords() {
  const { t } = useTranslation("pwa");
  return { text: t("update.toast"), reload: t("update.reload"), later: t("update.later") };
}
