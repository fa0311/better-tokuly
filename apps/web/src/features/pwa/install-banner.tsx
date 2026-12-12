import { useRouterState } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import { useAppStoreUrl } from "#/lib/app-store";
import {
  calmPage,
  nudgeDismissed,
  useFloating,
  useFloatingNudge,
  useNudgeResting,
} from "#/lib/nudge";
import { useTranslation } from "#/lib/use-translation";
import { hasGuide, openInstallGuide, promptInstall, useInstallWay } from "./install";
import { installOffer } from "./install-offer";
import { useOnline } from "./online";
import { OpenInApp } from "./open-in-app";

/** The app gets this long to settle after it starts before the offer may slide in. */
const SETTLE_MS = 2500;

/**
 * The floating offer of the app on a phone: the store's page (or the APK) where the
 * deployment names one (`useAppStoreUrl`), and putting Tokuly on the home screen where the
 * browser can; both side by side when both are there (`installOffer`), the main one first
 * (`PREFER_PWA`). Never in the installed app (nor in the app's web views). It is an overlay above
 * the tab bar, so nothing on the page moves when it comes or goes; it waits while the ask to turn
 * push on floats there, and "later" rests it for 3 days, then 7, 14 and 30 (`@tokuly/core/nudge`);
 * the settings' 「アプリとして使う」 offers it all along.
 */
export function InstallBanner() {
  const { t } = useTranslation("pwa");
  const way = useInstallWay();
  const store = useAppStoreUrl();
  const online = useOnline();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const resting = useNudgeResting("install");
  const floating = useFloatingNudge();
  const [settled, setSettled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const offer = installOffer(store, way === "prompt", hasGuide(way));
  const offered = way !== "installed" && (offer.app || offer.home !== null);
  const shown =
    offered &&
    !resting &&
    settled &&
    online &&
    calmPage(pathname) &&
    (floating === null || floating === "install");
  useFloating("install", shown);
  if (!shown) return null;

  const dismiss = () => nudgeDismissed("install");
  const install = async () => {
    if (offer.home !== "prompt") {
      openInstallGuide();
      return;
    }
    setBusy(true);
    const outcome = await promptInstall();
    setBusy(false);
    // "No" to the browser's dialog is an answer too: do not ask again right away.
    if (outcome === "dismissed") dismiss();
  };

  const toStore = () => {
    window.open(store ?? "", "_blank", "noopener");
    dismiss();
  };
  // The text speaks of what the main button does.
  const aboutApp = offer.first === "app";

  return (
    <aside
      aria-label={t("banner.label")}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(max(env(safe-area-inset-bottom),0.75rem)+5rem)] md:pb-6"
    >
      <div className="sticker pointer-events-auto relative flex w-full max-w-md animate-slide-up flex-wrap items-center gap-3 rounded-3xl bg-surface p-3">
        <img
          src="/icon.svg"
          alt=""
          className="size-11 shrink-0 rounded-[22%] border-2 border-ink"
        />
        <div className="min-w-0 flex-1 [word-break:auto-phrase]">
          <p className="font-black leading-snug">
            {aboutApp ? t("banner.appTitle") : t("banner.title")}
          </p>
          <p className="text-[13px] font-normal leading-snug text-ink-soft">
            {aboutApp
              ? t("banner.appBody")
              : way === "ios-in-app"
                ? t("banner.inAppBody")
                : t("banner.body")}
          </p>
          {/* Someone who already has the app goes on there, on the page being shown. */}
          {store && <OpenInApp className="text-[13px]" />}
        </div>
        {store && offer.home ? (
          // Both: a row of their own under the text, the main one first.
          <div className="flex basis-full gap-2 [&>*]:flex-1">
            {offer.first === "home" && (
              <Button size="sm" loading={busy} onClick={install}>
                {t("banner.addHome")}
              </Button>
            )}
            <Button
              size="sm"
              variant={offer.first === "app" ? "primary" : "secondary"}
              onClick={toStore}
            >
              {t("banner.getApp")}
            </Button>
            {offer.first === "app" && (
              <Button size="sm" variant="secondary" loading={busy} onClick={install}>
                {t("banner.addHome")}
              </Button>
            )}
          </div>
        ) : store ? (
          <Button size="sm" className="shrink-0" onClick={toStore}>
            {t("banner.toStore")}
          </Button>
        ) : (
          <Button size="sm" className="shrink-0" loading={busy} onClick={install}>
            {offer.home === "prompt" ? t("banner.install") : t("banner.howTo")}
          </Button>
        )}
        {/* On the corner, so it takes no room from the text; the ring around it widens what a finger can hit. */}
        <button
          type="button"
          aria-label={t("banner.dismiss")}
          onClick={dismiss}
          className="sticker-sm absolute -top-3 -right-2 grid size-8 place-items-center rounded-full bg-surface text-ink-soft before:absolute before:-inset-2 before:content-[''] hover:text-ink"
        >
          <X className="size-4" />
        </button>
      </div>
    </aside>
  );
}
