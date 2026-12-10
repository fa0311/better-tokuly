import { admin } from "@tokuly/api";
import {
  CLIENT_ERRORS_KEY,
  type ClientErrorKind,
  createClientErrorReporter,
} from "@tokuly/core/errors";
import { api } from "#/lib/api";

/**
 * This browser's own errors, for whoever runs the server (`ClientReportService`): what nothing
 * caught, promises nobody handled, and pages that failed to render. What a report carries, and
 * what it never does, is `@tokuly/core/errors`. A person turns it off in the privacy settings,
 * for this browser.
 */

const KIND: Record<ClientErrorKind, admin.ClientErrorKind> = {
  uncaught: admin.ClientErrorKind.UNCAUGHT,
  unhandledRejection: admin.ClientErrorKind.UNHANDLED_REJECTION,
  render: admin.ClientErrorKind.RENDER,
  nativeCrash: admin.ClientErrorKind.NATIVE_CRASH,
};

/** A build that is gone after a deploy, or a browser without WebGL: not errors of the program. */
const EXPECTED = /dynamically imported module|Importing a module script failed|WebGL/iu;

/** Whether this browser sends reports: the person's choice, on unless turned off. */
export function clientErrorsEnabled(): boolean {
  try {
    return localStorage.getItem(CLIENT_ERRORS_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setClientErrorsEnabled(enabled: boolean): void {
  try {
    if (enabled) localStorage.removeItem(CLIENT_ERRORS_KEY);
    else localStorage.setItem(CLIENT_ERRORS_KEY, "off");
  } catch {
    // Without storage the choice lasts as long as nothing is sent: nothing to keep.
  }
}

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

function deviceClass(): "phone" | "tablet" | "desktop" {
  if (!window.matchMedia("(pointer: coarse)").matches) return "desktop";
  return Math.min(window.innerWidth, window.innerHeight) < 600 ? "phone" : "tablet";
}

let currentRoute: () => string = () => "";

const reporter = createClientErrorReporter({
  context: () => ({
    release: release(),
    route: currentRoute(),
    os: os(),
    deviceClass: deviceClass(),
  }),
  // A development server's errors are on the developer's screen already.
  enabled: () => !import.meta.env.DEV && clientErrorsEnabled(),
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

/** Reports one error of this browser, unless it is one the page already explains. */
export function reportClientError(thrown: unknown, kind: ClientErrorKind): void {
  if (thrown instanceof Error && EXPECTED.test(thrown.message)) return;
  reporter.report(thrown, kind);
}

/**
 * Reports what nothing caught from now on. `route` gives the pattern of the page on screen
 * (`/u/$handle`). Returns what stops it.
 */
export function watchClientErrors(route: () => string): () => void {
  currentRoute = route;
  const onError = (event: ErrorEvent) =>
    reportClientError(event.error ?? event.message, "uncaught");
  const onRejection = (event: PromiseRejectionEvent) =>
    reportClientError(event.reason, "unhandledRejection");
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
