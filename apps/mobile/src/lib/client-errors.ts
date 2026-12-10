import { admin } from "@tokuly/api";
import {
  CLIENT_ERRORS_KEY,
  type ClientErrorKind,
  createClientErrorReporter,
} from "@tokuly/core/errors";
import { useSegments } from "expo-router";
import { useEffect } from "react";
import { create } from "zustand";
import { api } from "#/lib/api";
import { appVersion, deviceClass, osKind, osName } from "#/platform/device";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

/**
 * This app's own errors, for whoever runs the server (`ClientReportService`): what nothing
 * caught, and screens that failed to render. What a report carries, and what it never does, is
 * `@tokuly/core/errors`. A person turns it off in the privacy settings, for this phone.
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

const reporter = createClientErrorReporter({
  context: () => ({ release: appVersion, route, os: osName, deviceClass }),
  // A development build's errors are on the developer's screen already.
  enabled: () => !__DEV__ && (useChoice.getState().enabled ?? stored()),
  send: (report) =>
    api()
      .service(admin.ClientReportService)
      .reportClientError({
        ...report,
        kind: KIND[report.kind],
        platform: osKind === "ios" ? admin.ClientPlatform.IOS : admin.ClientPlatform.ANDROID,
      }),
});

/** Reports one error of this app. */
export const reportClientError = (thrown: unknown, kind: ClientErrorKind) =>
  reporter.report(thrown, kind);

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

let watching = false;

/** Reports what nothing caught from now on, then lets React Native handle it as before. */
export function watchClientErrors(): void {
  const utils = (globalThis as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;
  if (watching || !utils) return;
  watching = true;
  const before = utils.getGlobalHandler();
  utils.setGlobalHandler((error, isFatal) => {
    reportClientError(error, "uncaught");
    before(error, isFatal);
  });
}
