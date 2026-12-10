/**
 * What a client reports about its own errors (`ClientReportService.ReportClientError`): the
 * error's class, a cleaned message and the stack's frames, with the build, the route's pattern,
 * the system and the kind of device. Never who it happened to: no account, no text a person
 * wrote, no address of a page, no position. The server cleans the same again.
 */

export type ClientErrorKind = "uncaught" | "unhandledRejection" | "render" | "nativeCrash";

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

const MAX_MESSAGE = 500;
const MAX_STACK = 8000;
const MAX_FRAMES = 40;

/**
 * `text` without what could name a person or a place: words with an `@` (addresses, handles),
 * web addresses, quoted text, and every run of digits (IDs, coordinates).
 */
export function scrubMessage(text: string): string {
  return text
    .replace(/(["'`])(?:(?!\1).)*\1/gsu, "$1…$1")
    .replace(/「[^」]*」/gu, "「…」")
    .replace(/\S*(?:@|:\/\/)\S*/gu, "<redacted>")
    .replace(/\d+/gu, "0")
    .slice(0, MAX_MESSAGE);
}

/** `at name (file:1:2)` (V8, Hermes) or `name@file:1:2` (Firefox, Safari). */
const isFrame = (line: string) => line.startsWith("at ") || /^\S*@\S*\d$/u.test(line);

/**
 * The frames of a stack: function names and positions in the program's own files, without the
 * origin and the query of each file's address. Lines that are not frames go: the first line of
 * a stack repeats the message.
 */
export function scrubStack(stack: string): string {
  return stack
    .split("\n")
    .map((line) => line.trim())
    .filter(isFrame)
    .slice(0, MAX_FRAMES)
    .map((line) =>
      line.replace(
        /[a-z][a-z0-9+.-]*:\/\/[^/\s)]*([^\s)?#]*?)(?:[?#][^\s):]*)?((?::\d+){0,2})(?=[\s)]|$)/giu,
        "$1$2",
      ),
    )
    .join("\n")
    .slice(0, MAX_STACK);
}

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
    name: (error?.name ?? typeof thrown).slice(0, 100),
    message: scrubMessage(error ? error.message : String(thrown)),
    stack: scrubStack(error?.stack ?? ""),
    os: scrubMessage(context.os).slice(0, 64),
    deviceClass: context.deviceClass,
  };
}

export interface ClientErrorReporter {
  /** Reports `thrown` unless reporting is off, it was reported already, or enough was sent. */
  report(thrown: unknown, kind: ClientErrorKind): void;
}

/**
 * Sends each different error once and at most `limit` per run of the client: a screen that
 * fails on every render says so once. `enabled` is the person's choice, asked at every error.
 * Sending never throws and never reports its own failure.
 */
export function createClientErrorReporter(options: {
  context: () => ClientErrorContext;
  enabled: () => boolean;
  send: (report: ClientErrorReport) => Promise<unknown>;
  limit?: number;
}): ClientErrorReporter {
  const sent = new Set<string>();
  const limit = options.limit ?? 5;
  return {
    report(thrown, kind) {
      try {
        if (sent.size >= limit || !options.enabled()) return;
        const report = clientErrorReport(thrown, kind, options.context());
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

/** Where the person's choice to send no reports is kept on the device (`"off"`). */
export const CLIENT_ERRORS_KEY = "tokuly.errorReports";
