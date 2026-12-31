import { maxItems, maxLength } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { protoItemsRule } from "@tokuly/core/proto-rules";
import { codePoints, NO_CONTROLS, NO_CONTROLS_BUT_BREAKS, textRule } from "@tokuly/core/text-rules";
import * as v from "valibot";

/**
 * The rules of the developer console's forms, as the forms check them
 * before sending: the server's (dev `webhooks.rs`, `apps.rs`, `lib.rs`),
 * with its reasons as the messages. Addresses are read as browsers read
 * them (WHATWG URL); what depends on the server's configuration (a public
 * webhook host) stays its answer. Move to the proto (`buf.validate`) with
 * dev's rules.
 */

const URL_MAX = 2000;
export const WEBHOOK_URL_MAX = URL_MAX;
export const WEBHOOK_DESCRIPTION_MAX = 200;

/** The length of an address as the server measures it: UTF-8 bytes, as typed. */
const bytes = (text: string) => new TextEncoder().encode(text).length;

/** An http(s) address without a user name, password or fragment (WHATWG URL). */
function parsed(text: string): URL | undefined {
  try {
    return new URL(text);
  } catch {
    return undefined;
  }
}

/** No user name, password or fragment. */
const plain = (url: URL, text: string) =>
  url.username === "" && url.password === "" && url.hash === "" && !text.includes("#");

function deliverable(text: string): boolean {
  const url = parsed(text);
  if (!url) return false;
  return (url.protocol === "https:" || url.protocol === "http:") && plain(url, text);
}

export const webhookUrlRule = v.pipe(
  v.string(),
  v.trim(),
  v.check((text) => text !== "" && bytes(text) <= WEBHOOK_URL_MAX, "WEBHOOK_URL_INVALID"),
  v.check(deliverable, "WEBHOOK_URL_INVALID"),
);

/** Text of at most `max` characters, line breaks the only control characters (`clean_text`). */
const cleanText = (max: number, reason: string) =>
  textRule({ max, reason, pattern: NO_CONTROLS_BUT_BREAKS });

/** A required one-line name of at most `max` characters (`clean_name`). */
const cleanName = (max: number, reason: string) =>
  textRule({ max, reason, required: true, pattern: NO_CONTROLS });

export const webhookDescriptionRule = cleanText(WEBHOOK_DESCRIPTION_MAX, "DESCRIPTION_TOO_LONG");

export const eventTypesRule = v.pipe(v.array(v.string()), v.minLength(1, "EVENT_TYPES_REQUIRED"));

// ── Access tokens ──

export const TOKEN_NAME_MAX = 60;

// ── Applications ──

export const APP_NAME_MAX = 60;
export const APP_DESCRIPTION_MAX = 500;

export const appNameRule = cleanName(APP_NAME_MAX, "APP_NAME_INVALID");

export const appDescriptionRule = cleanText(APP_DESCRIPTION_MAX, "DESCRIPTION_TOO_LONG");

/** An application's page: empty, or an https address with a host and no credentials. */
export const pageUrlRule = v.pipe(
  v.string(),
  v.trim(),
  v.check((text) => {
    if (text === "") return true;
    const url = parsed(text);
    return (
      bytes(text) <= URL_MAX &&
      url?.protocol === "https:" &&
      url.host !== "" &&
      url.username === "" &&
      url.password === ""
    );
  }, "URL_INVALID"),
);

/** The redirect URIs typed one to a line, without the blank ones. */
export const linesOf = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** A loopback address literal (`127.0.0.1`, `[::1]`), as browsers write the host down. */
const loopback = (url: URL) =>
  /^127\.\d+\.\d+\.\d+$/.test(url.hostname) || url.hostname === "[::1]";

/**
 * A redirect URI (RFC 8252, as the server takes it): https; http on a
 * loopback address or `localhost`; or, for a public client, a private-use
 * scheme in reverse-domain form (`com.example.app:/callback`). No
 * credentials, no fragment.
 */
function redirectUriOk(uri: string, confidential: boolean): boolean {
  const url = parsed(uri);
  if (!url || bytes(uri) > URL_MAX || !plain(url, uri)) return false;
  if (url.protocol === "https:") return url.host !== "";
  if (url.protocol === "http:") return loopback(url) || url.hostname === "localhost";
  // No authority at all (the server's `!has_host()`): `com.example.app:///cb` has an empty one,
  // which `url.host` does not tell from none; the serialization does.
  return !confidential && url.protocol.includes(".") && !url.href.startsWith(`${url.protocol}//`);
}

const redirectUriCount = protoItemsRule(dev.CreateAppRequestSchema, "redirectUris");

/** The redirect URIs field (one to a line) of a confidential or a public client. */
export function redirectUrisRule(confidential: boolean) {
  return v.pipe(
    v.string(),
    v.transform(linesOf),
    // How many: `CreateAppRequest.redirect_uris`'s rules (1–10, REDIRECT_URI_REQUIRED, TOO_MANY_REDIRECT_URIS).
    v.rawCheck(({ dataset, addIssue }) => {
      if (!dataset.typed) return;
      const refused = v.safeParse(redirectUriCount, dataset.value).issues?.[0];
      if (refused) addIssue({ message: refused.message });
    }),
    v.check(
      (uris) => uris.every((uri) => redirectUriOk(uri, confidential)),
      "REDIRECT_URI_INVALID",
    ),
  );
}

export const scopesRule = v.pipe(v.array(v.string()), v.minLength(1, "SCOPES_REQUIRED"));

export const tokenNameRule = cleanName(TOKEN_NAME_MAX, "TOKEN_NAME_INVALID");

// ── Mini apps (`mini_apps.rs`) ──

export const MINI_APP_NAME_MAX = 30;
export const miniAppNameRule = cleanName(MINI_APP_NAME_MAX, "MINI_APP_NAME_INVALID");

export const MINI_APP_DESCRIPTION_MAX = 200;
export const miniAppDescriptionRule = cleanText(
  MINI_APP_DESCRIPTION_MAX,
  "MINI_APP_DESCRIPTION_TOO_LONG",
);

export const COMMANDS_MAX = maxItems(dev.MiniAppCommandListSchema, "commands");
export const COMMAND_NAME_MAX = 32;
export const COMMAND_DESCRIPTION_MAX = maxLength(dev.MiniAppCommandSchema, "description");
export const COMMAND_PATH_MAX = maxLength(dev.MiniAppCommandSchema, "path");

/** Why the server would refuse a part of a command (`MiniAppCommand`'s rules); `others` are the names before it. */
export function commandProblem(
  part: "name" | "description" | "path",
  typed: string,
  others: readonly string[],
): string | undefined {
  const text = typed.trim();
  const long = (max: number | undefined) => max !== undefined && codePoints(text) > max;
  if (part === "name") {
    if (!/^[a-z0-9-]{1,32}$/.test(text)) return "MINI_APP_COMMAND_NAME_INVALID";
    return others.includes(text) ? "MINI_APP_COMMAND_REPEATED" : undefined;
  }
  if (part === "description")
    return text === "" || long(COMMAND_DESCRIPTION_MAX) || !NO_CONTROLS.test(text)
      ? "MINI_APP_COMMAND_DESCRIPTION_INVALID"
      : undefined;
  return long(COMMAND_PATH_MAX) || !/^\/([^/\\\p{Cc}][^\\\p{Cc}]*)?$/u.test(text)
    ? "MINI_APP_COMMAND_PATH_INVALID"
    : undefined;
}

/** Where a mini app starts: https on a named host, or, in developer mode, the own machine. */
export const launchUrlRule = v.pipe(
  v.string(),
  v.trim(),
  v.check((text) => {
    const url = parsed(text);
    if (!url || bytes(text) > URL_MAX || !plain(url, text)) return false;
    if (url.protocol === "http:") return loopback(url) || url.hostname === "localhost";
    return url.protocol === "https:" && /^[a-z0-9.-]+[a-z][a-z0-9-]*$/.test(url.hostname);
  }, "LAUNCH_URL_INVALID"),
);

export const REVIEW_NOTE_MAX = 500;
export const reviewNoteRule = cleanText(REVIEW_NOTE_MAX, "REVIEW_NOTE_TOO_LONG");
