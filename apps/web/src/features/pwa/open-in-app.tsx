import { useRouterState } from "@tanstack/react-router";
import { appHasScreen, appUrl } from "@tokuly/core/links/app";
import { useSyncExternalStore } from "react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useIsStandalone } from "./install";
import { storePlatform } from "./platform";

const never = () => () => {};
const onPhone = () => storePlatform(navigator.userAgent, navigator.maxTouchPoints) !== null;

/**
 * 「アプリで開く」: hands the page being shown (or `path`) over to the phone app
 * (`tokuly://…`, the same paths as the web's). Only on a phone, only in a browser tab (the
 * installed web app is where its user chose to be) and only for a page the app has a screen
 * of its own for. A phone without the app does nothing on the tap, so it is a quiet text
 * link, never the main button of a page.
 */
export function OpenInApp({ path, className }: { path?: string; className?: string }) {
  const { t } = useTranslation("pwa");
  const here = useRouterState({ select: (state) => state.location.href });
  const phone = useSyncExternalStore(never, onPhone, () => false);
  const installed = useIsStandalone();
  const target = path ?? here;
  if (!phone || installed || !appHasScreen(target)) return null;
  return (
    <a
      href={appUrl(target)}
      className={cn("text-sm font-bold text-ink-soft underline underline-offset-4", className)}
    >
      {t("openInApp")}
    </a>
  );
}
