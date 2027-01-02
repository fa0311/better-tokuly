import { admin, Code, ConnectError, createApi } from "@tokuly/api";
import {
  CLIENT_ERROR_KIND,
  CLIENT_ERRORS_KEY,
  type ClientErrorKind,
  type ClientErrorReport,
  createClientErrorReporter,
} from "@tokuly/core/client-errors";
import { serverClock } from "@tokuly/core/server/clock";
import { create } from "zustand";
import { API_URL, SERVER_URL } from "#/lib/config";
import { withoutCookies } from "#/lib/fetch";
import { takeCrashes } from "#/platform/crash-log";
import { apiClientKind, appVersion, deviceClass, osKind, osName } from "#/platform/device";
import { keepReport, takeReports } from "#/platform/pending-reports";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

/**
 * This app's own errors, for whoever runs the server (`ClientReportService`): what nothing
 * caught, promises nobody handled, screens that failed to render, and crashes below JavaScript,
 * told at the next start. What a report carries, and what it never does, is
 * `@tokuly/core/client-errors`. A person turns it off in the privacy settings, for this phone.
 *
 * It is the first module of the app to run (`index.ts`), so that an app that fails at every start
 * says so at every start. Nothing it imports may fail on what the phone keeps, or need the session,
 * the language or a screen: what those throw is for it to tell.
 */

/** The choice as this run of the app knows it; before that, as the phone kept it. */
const useChoice = create<{ enabled?: boolean }>(() => ({}));

/** `undefined` while the phone cannot say: then nothing is sent, and what is written down waits. */
function stored(): boolean | undefined {
  try {
    return readSecureNow(CLIENT_ERRORS_KEY) !== "off";
  } catch {
    return undefined;
  }
}
const choice = () => useChoice.getState().enabled ?? stored();

/** Whether this phone sends reports: the person's choice, on unless turned off. */
export function useClientErrorsEnabled(): boolean {
  return useChoice((known) => known.enabled) ?? stored() ?? false;
}

export function setClientErrorsEnabled(enabled: boolean): void {
  useChoice.setState({ enabled });
  void writeSecure(CLIENT_ERRORS_KEY, enabled ? null : "off");
}

/** The pattern of the screen in front (`/(app)/chat/[id]`), kept by `useClientErrorRoute`. */
let route = "";
export function setClientErrorRoute(pattern: string): void {
  route = pattern;
}

// A development build's errors are on the developer's screen already.
const enabled = () => !__DEV__ && choice() !== false;

/** The server as nobody asks it: a report says nothing of an account, and waits for no session. */
function service() {
  const api = createApi({
    baseUrl: API_URL,
    client: apiClientKind,
    fetch: withoutCookies,
    clock: serverClock,
  });
  api.session.assumeSignedOut();
  return api.service(admin.ClientReportService);
}

/** What is being sent: an error that ends the app waits for it (`endOnceSent`). */
const underWay = new Set<Promise<unknown>>();
function follow(work: Promise<unknown>): void {
  underWay.add(work);
  const done = () => underWay.delete(work);
  work.then(done, done);
}

/**
 * Sends one report, written down first: an error nothing caught ends the app before the request
 * is out, and the next start sends it. It stays written down until the server has answered.
 */
async function send(report: ClientErrorReport): Promise<void> {
  // Before a server is chosen there is nobody to tell.
  if (!SERVER_URL) return;
  const forget = keepReport({ server: SERVER_URL, report });
  if (choice() === undefined) return;
  try {
    await service().reportClientError({
      ...report,
      kind: CLIENT_ERROR_KIND[report.kind],
      platform: osKind === "ios" ? admin.ClientPlatform.IOS : admin.ClientPlatform.ANDROID,
    });
  } catch (error) {
    // Refused for good; anything else is a server that was not reached.
    const code = ConnectError.from(error).code;
    if (code !== Code.InvalidArgument && code !== Code.ResourceExhausted) throw error;
  }
  forget();
}

const sending = (report: ClientErrorReport) => {
  const sent = send(report);
  follow(sent);
  return sent;
};
const reporter = createClientErrorReporter({ enabled, send: sending });
const context = () => ({ release: appVersion, route, os: osName, deviceClass });

/** Reports one error of this app. */
export const reportClientError = (thrown: unknown, kind: ClientErrorKind) =>
  reporter.report(thrown, kind, context());

/** Reports what an earlier run could not: errors that ended it, and crashes below JavaScript. */
async function reportEarlier(): Promise<void> {
  // Not known whom to tell, or whether: what waits stays for a start that knows.
  if (!SERVER_URL || choice() === undefined) return;
  const reports = takeReports();
  if (enabled())
    for (const { server, report } of reports)
      if (server === SERVER_URL) void sending(report).catch(() => {});
  const crashes = await takeCrashes();
  if (!enabled()) return;
  for (const { name, stack, release } of crashes)
    reporter.report(Object.assign(new Error(""), { name, stack }), "nativeCrash", {
      ...context(),
      release,
      route: "",
    });
}

interface ErrorUtilsLike {
  getGlobalHandler(): (error: unknown, isFatal?: boolean) => void;
  setGlobalHandler(handler: (error: unknown, isFatal?: boolean) => void): void;
}

interface HermesLike {
  enablePromiseRejectionTracker?(options: {
    allRejections: boolean;
    onUnhandled(id: number, rejection: unknown): void;
  }): void;
}

/** How long an error that ends the app waits for the reports on their way. */
const LEAVING_MS = 3_000;

/**
 * Lets React Native end the app once what is being sent has left. A request goes out only after the
 * code that runs now: an app that fails while it starts would otherwise end before any report of it
 * does, at every start.
 */
async function endOnceSent(end: () => void): Promise<void> {
  let waiting = true;
  const timer = setTimeout(() => {
    waiting = false;
    end();
  }, LEAVING_MS);
  while (waiting && underWay.size > 0) await Promise.allSettled(underWay);
  if (!waiting) return;
  clearTimeout(timer);
  end();
}

let watching = false;

/** Reports what nothing caught from now on, then lets React Native handle it as before. */
export function watchClientErrors(): void {
  // Development has React Native's own tracker and screens.
  if (watching || __DEV__) return;
  watching = true;
  const scope = globalThis as { ErrorUtils?: ErrorUtilsLike; HermesInternal?: HermesLike };
  const before = scope.ErrorUtils?.getGlobalHandler();
  scope.ErrorUtils?.setGlobalHandler((error, isFatal) => {
    reportClientError(error, "uncaught");
    const end = () => before?.(error, isFatal);
    if (isFatal && underWay.size > 0) void endOnceSent(end);
    else end();
  });
  // React Native tracks them in development only; a release says nothing about them anywhere.
  scope.HermesInternal?.enablePromiseRejectionTracker?.({
    allRejections: true,
    onUnhandled: (_, rejection) => reportClientError(rejection, "unhandledRejection"),
  });
  follow(reportEarlier());
}
