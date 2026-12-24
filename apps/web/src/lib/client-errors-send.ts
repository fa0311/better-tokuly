import { admin } from "@tokuly/api";
import {
  type ClientErrorContext,
  type ClientErrorKind,
  createClientErrorReporter,
} from "@tokuly/core/client-errors";
import { api } from "#/lib/api";

/**
 * Cleans and sends what `#/lib/client-errors` caught, which loads this file with the first error:
 * no page waits for the cleaning, nor for the staff API's description of every call.
 */

const KIND: Record<ClientErrorKind, admin.ClientErrorKind> = {
  uncaught: admin.ClientErrorKind.UNCAUGHT,
  unhandledRejection: admin.ClientErrorKind.UNHANDLED_REJECTION,
  render: admin.ClientErrorKind.RENDER,
  nativeCrash: admin.ClientErrorKind.NATIVE_CRASH,
};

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
        kind: KIND[report.kind],
        platform:
          "__TAURI_INTERNALS__" in window ? admin.ClientPlatform.DESKTOP : admin.ClientPlatform.WEB,
      }),
});

/** Sends one error, which happened on the page with the pattern `route`. */
export function sendClientError(thrown: unknown, kind: ClientErrorKind, route: string): void {
  reporter.report(thrown, kind, {
    release: release(),
    route,
    os: os(),
    deviceClass: deviceClass(),
  });
}
