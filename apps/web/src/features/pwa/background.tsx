import { useQueryClient } from "@tanstack/react-query";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { onDemand } from "#/components/on-demand";
import i18n from "#/lib/i18n";
import { onLateSent } from "#/lib/late-writes";
import { useTranslation } from "#/lib/use-translation";
import { useAppBadge } from "./app-badge";
import { useInstall } from "./install";
import { InstallBanner } from "./install-banner";
import { OfflineStatus } from "./offline-status";
import { keepAppForOffline, startServiceWorker, useWorker } from "./service-worker";
import "./standalone.css";
import { useThemeColor } from "./theme-color";
import { useUpdateOffer } from "./update-offer";

const InstallGuide = onDemand(
  () => import("./install-guide").then((module) => module.InstallGuide),
  "toast",
);

/**
 * Runs for as long as someone is signed in: everything that makes the web
 * app behave like an installed one. The service worker (offline page, caches,
 * the offer of a new version), the unread count on the app's icon, the colour of
 * the bars around the page, what a screen reader
 * hears when the connection goes, and the offer to install.
 */
export default function PwaBackground() {
  const { i18n: shown } = useTranslation("pwa");
  // The guide loads the first time it opens, and stays mounted so it can animate out.
  const guideOpen = useInstall((state) => state.guideOpen);
  const [guideOpened, setGuideOpened] = useState(false);
  if (guideOpen && !guideOpened) setGuideOpened(true);

  useEffect(startServiceWorker, []);
  const running = useWorker((state) => state.status === "active");
  const language = shown.language;
  useEffect(() => (running ? keepAppForOffline(language) : undefined), [running, language]);
  useAppBadge();
  useThemeColor();
  useUpdateOffer();

  // What this page read may be from before a write of the page before it, which went out only now.
  const queryClient = useQueryClient();
  useEffect(() => onLateSent(() => void queryClient.invalidateQueries()), [queryClient]);

  // Said once, when it happens: not again when the language changes.
  useEffect(() => {
    const t = i18n.getFixedT(null, "pwa");
    return useInstall.subscribe((state, previous) => {
      if (state.justInstalled && !previous.justInstalled)
        toast.success(t("install.installedToast"));
    });
  }, []);

  return (
    <>
      <OfflineStatus />
      <InstallBanner />
      {guideOpened && (
        <Suspense fallback={null}>
          <InstallGuide />
        </Suspense>
      )}
    </>
  );
}
