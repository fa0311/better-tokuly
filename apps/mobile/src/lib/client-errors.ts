import { admin, Code, ConnectError } from "@tokuly/api";
import {
  CLIENT_ERRORS_KEY,
  type ClientErrorKind,
  type ClientErrorReport,
  createClientErrorReporter,
} from "@tokuly/core/client-errors";
import { useSegments } from "expo-router";
import { useEffect } from "react";
import { create } from "zustand";
import { api } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";
import { takeCrashes } from "#/platform/crash-log";
import { appVersion, deviceClass, osKind, osName } from "#/platform/device";
import { keepReport, takeReports } from "#/platform/pending-reports";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

/**
 * This app's own errors, for whoever runs the server (`ClientReportService`): what nothing
 * caught, promises nobody handled, screens that failed to render, and crashes below JavaScript,
 * told at the next start. What a report carries, and what it never does, is
 * `@tokuly/core/client-errors`. A person turns it off in the privacy settings, for this phone.
 */

const KIND: Record<ClientErrorKind, admin.ClientErrorKind> = {
  uncaught: admin.ClientErrorKind.UNCAUGHT,
  unhandledRejection: admin.ClientErrorKind.UNHANDLED_REJECTION,
  render: admin.ClientErrorKind.RENDER,
  nativeCrash: admin.ClientErrorKind.NATIVE_CRASH,
};

/** The choice as this run of the app knows it; before that, as the phone kept it. */
const useChoice = create<{ enabled?: boolean }>(() => ({}));
const stored = () => readSecureNow(CLIENT_ERRORS_KEY) !== "off";

/** Whether this phone sends reports: the person's choice, on unless turned off. */
export function useClientErrorsEnabled(): boolean {
  return useChoice((choice) => choice.enabled) ?? stored();
}

export function setClientErrorsEnabled(enabled: boolean): void {
  useChoice.setState({ enabled });
  void writeSecure(CLIENT_ERRORS_KEY, enabled ? null : "off");
}

/** The pattern of the screen in front (`/(app)/chat/[id]`), kept by `useClientErrorRoute`. */
let route = "";

// A development build's errors are on the developer's screen already.
const enabled = () => !__DEV__ && (useChoice.getState().enabled ?? stored());

/**
 * Sends one report, written down first: an error nothing caught ends the app before the request
 * is out, and the next start sends it. It stays written down until the server has answered.
 */
async function send(report: ClientErrorReport): Promise<void> {
  const forget = keepReport({ server: SERVER_URL, report });
  try {
    await api()
      .service(admin.ClientReportService)
      .reportClientError({
        ...report,
        kind: KIND[report.kind],
        platform: osKind === "ios" ? admin.ClientPlatform.IOS : admin.ClientPlatform.ANDROID,
      });
  } catch (error) {
    // Refused for good; anything else is a server that was not reached.
    const code = ConnectError.from(error).code;
    if (code !== Code.InvalidArgument && code !== Code.ResourceExhausted) throw error;
  }
  forget();
}

const reporter = createClientErrorReporter({ enabled, send });
const context = () => ({ release: appVersion, route, os: osName, deviceClass });

/** Reports one error of this app. */
export const reportClientError = (thrown: unknown, kind: ClientErrorKind) =>
  reporter.report(thrown, kind, context());

/** Reports what an earlier run could not: errors that ended it, and crashes below JavaScript. */
async function reportEarlier(): Promise<void> {
  const [reports, crashes] = [takeReports(), await takeCrashes()];
  if (!enabled()) return;
  for (const { server, report } of reports)
    if (server === SERVER_URL) void send(report).catch(() => {});
  for (const { name, stack, release } of crashes)
    reporter.report(Object.assign(new Error(""), { name, stack }), "nativeCrash", {
      ...context(),
      release,
      route: "",
    });
}

/** Keeps the pattern of the screen in front for the reports. For the root layout. */
export function useClientErrorRoute(): void {
  const segments = useSegments();
  useEffect(() => {
    route = `/${segments.join("/")}`;
  }, [segments]);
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
    before?.(error, isFatal);
  });
  // React Native tracks them in development only; a release says nothing about them anywhere.
  scope.HermesInternal?.enablePromiseRejectionTracker?.({
    allRejections: true,
    onUnhandled: (_, rejection) => reportClientError(rejection, "unhandledRejection"),
  });
  void reportEarlier().catch(() => {});
}
