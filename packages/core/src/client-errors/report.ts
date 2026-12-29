/**
 * What a client reports about its own errors (`ClientReportService.ReportClientError`): the
 * error's class, a cleaned message and the stack's frames, with the build, the route's pattern,
 * the system and the kind of device. Never who it happened to: no account, no text a person
 * wrote, no address of a page, no position. The server cleans the same again.
 */
import { admin } from "@tokuly/api";
import type { ClientErrorKind } from "./kinds";
import { scrubMessage, scrubName, scrubOs, scrubStack } from "./scrub";

/** One report, in the shape of the request without its two enums. */
export interface ClientErrorReport {
  kind: ClientErrorKind;
  release: string;
  route: string;
  name: string;
  message: string;
  stack: string;
  os: string;
  deviceClass: string;
}

/** Each kind as the request names it. */
export const CLIENT_ERROR_KIND: Record<ClientErrorKind, admin.ClientErrorKind> = {
  uncaught: admin.ClientErrorKind.UNCAUGHT,
  unhandledRejection: admin.ClientErrorKind.UNHANDLED_REJECTION,
  render: admin.ClientErrorKind.RENDER,
  nativeCrash: admin.ClientErrorKind.NATIVE_CRASH,
};

/** What the client knows of itself when an error happens. */
export interface ClientErrorContext {
  /** The build: the app's version, or the web's entry chunk. */
  release: string;
  /** The route's pattern (`/u/$handle`), never the address. */
  route: string;
  /** The system and its version (`Android 15`). */
  os: string;
  deviceClass: "phone" | "tablet" | "desktop";
}

/**
 * Not the client's own failures: a refusal of the API, a request that was cancelled or lost its
 * connection, a file the device could not read. The server and the person already know.
 */
const NOT_OURS = new Set([
  "AbortError",
  "ConnectError",
  "NetworkError",
  "TransferError",
  "LocalFileError",
  "AssetFailedError",
  "AccountChanged",
]);

/** Only what a route's pattern is made of, so that an address never passes for one. */
const cleanRoute = (route: string) => (/^[0-9A-Za-z_$./()[\]+-]{0,120}$/u.test(route) ? route : "");
const cleanRelease = (release: string) => (/^[0-9A-Za-z_.+-]{0,64}$/u.test(release) ? release : "");

/** The report of `thrown`, whatever was thrown. */
export function clientErrorReport(
  thrown: unknown,
  kind: ClientErrorKind,
  context: ClientErrorContext,
): ClientErrorReport {
  const error = thrown instanceof Error ? thrown : undefined;
  return {
    kind,
    release: cleanRelease(context.release),
    route: cleanRoute(context.route),
    name: scrubName(error?.name ?? typeof thrown),
    message: scrubMessage(error ? error.message : String(thrown)),
    stack: scrubStack(error?.stack ?? ""),
    os: scrubOs(context.os),
    deviceClass: context.deviceClass,
  };
}

export interface ClientErrorReporter {
  /** Reports `thrown` unless reporting is off, it was reported already, or enough was sent. */
  report(thrown: unknown, kind: ClientErrorKind, context: ClientErrorContext): void;
}

/**
 * Sends each different error once and at most `limit` per run of the client: a screen that
 * fails on every render says so once. `enabled` is the person's choice, asked at every error.
 * Sending never throws and never reports its own failure.
 */
export function createClientErrorReporter(options: {
  enabled: () => boolean;
  send: (report: ClientErrorReport) => Promise<unknown>;
  limit?: number;
}): ClientErrorReporter {
  const sent = new Set<string>();
  const limit = options.limit ?? 5;
  return {
    report(thrown, kind, context) {
      try {
        if (sent.size >= limit || !options.enabled()) return;
        const report = clientErrorReport(thrown, kind, context);
        if (NOT_OURS.has(report.name)) return;
        const key = `${report.name}\n${report.stack.split("\n", 1)[0] ?? ""}\n${report.message}`;
        if (sent.has(key)) return;
        sent.add(key);
        void options.send(report).catch(() => {});
      } catch {
        // An error while reporting an error is nobody's business.
      }
    },
  };
}
