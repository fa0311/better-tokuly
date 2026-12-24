import { CLIENT_ERRORS_KEY, type ClientErrorKind } from "@tokuly/core/client-errors/kinds";
import { loadNow } from "#/lib/load-module";

/**
 * This browser's own errors, for whoever runs the server (`ClientReportService`): what nothing
 * caught, promises nobody handled, and pages that failed to render. What a report carries, and
 * what it never does, is `@tokuly/core/client-errors`. A person turns it off in the privacy settings,
 * for this browser.
 *
 * Every page watches; the code that cleans and sends (`client-errors-send.ts`) loads with the
 * first error.
 */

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

let currentRoute: () => string = () => "";

/** Reports one error of this browser, unless it is one the page already explains. */
export function reportClientError(thrown: unknown, kind: ClientErrorKind): void {
  // A development server's errors are on the developer's screen already.
  if (import.meta.env.DEV || !clientErrorsEnabled()) return;
  if (thrown instanceof Error && EXPECTED.test(thrown.message)) return;
  const route = currentRoute();
  loadNow(() => import("./client-errors-send")).then(
    ({ sendClientError }) => sendClientError(thrown, kind, route),
    // The code did not arrive: this one is not told.
    () => {},
  );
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
