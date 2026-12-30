import { admin } from "@tokuly/api";
import {
  CLIENT_ERROR_KIND,
  type ClientErrorContext,
  type ClientErrorKind,
  createClientErrorReporter,
} from "@tokuly/core/client-errors";
import { api } from "#/lib/api";

/**
 * Cleans and sends what `#/lib/client-errors` caught, which loads this file with the first error:
 * no page waits for the cleaning, nor for the staff API's description of every call.
 */

/** The build, by the name of its entry chunk (every build has its own). */
function release(): string {
  const entry = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
  return entry?.split("/").pop()?.split("?")[0] ?? "";
}

/** The system's name, without a version: browsers no longer tell it reliably. */
function os(): string {
  const agent = navigator.userAgent;
  if (/Android/u.test(agent)) return "Android";
  if (/iPhone|iPad|iPod/u.test(agent)) return "iOS";
  if (/Windows/u.test(agent)) return "Windows";
  if (/Mac OS X/u.test(agent)) return "macOS";
  if (/Linux/u.test(agent)) return "Linux";
  return "";
}

function deviceClass(): ClientErrorContext["deviceClass"] {
  if (!window.matchMedia("(pointer: coarse)").matches) return "desktop";
  return Math.min(window.innerWidth, window.innerHeight) < 600 ? "phone" : "tablet";
}

const reporter = createClientErrorReporter({
  // Asked before this file is loaded.
  enabled: () => true,
  send: (report) =>
    api()
      .service(admin.ClientReportService)
      .reportClientError({
        ...report,
        kind: CLIENT_ERROR_KIND[report.kind],
        platform:
          "__TAURI_INTERNALS__" in window ? admin.ClientPlatform.DESKTOP : admin.ClientPlatform.WEB,
      }),
});

/**
 * Chromium's notice that a size observed changed again while it was told: the rest is told with the
 * next frame, and nothing failed. It comes to `window`'s `error` event as these words, without an error.
 */
const CHROMIUM_NOTICE = "ResizeObserver loop completed with undelivered notifications.";

/** Sends one error, which happened on the page with the pattern `route`. */
export function sendClientError(thrown: unknown, kind: ClientErrorKind, route: string): void {
  if (thrown === CHROMIUM_NOTICE) return;
  reporter.report(thrown, kind, {
    release: release(),
    route,
    os: os(),
    deviceClass: deviceClass(),
  });
}
