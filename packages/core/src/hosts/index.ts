/**
 * Host names, in one spelling. A name is written in any alphabet
 * (`とくりー.ゆき.com`) and travels in ASCII (`xn--y8j6b9ett.xn--w8j2f.com`):
 * whatever is compared, kept or sent has the second, which `URL` gives, and
 * without the root's trailing dot. What a person reads is a matter of whose
 * name it is: this server's own and one they typed in its own alphabet
 * (`ownName`), another site's only where it cannot be taken for a different
 * name (`shownName`). The server's side is `backend/crates/core/src/host.rs`;
 * both are tested with `cases.json`.
 */
import { checkDomain, safeDisplay } from "@oomfware/safe-idn";
import { hostOf } from "../links/own";

/** `host[:port]` in its own alphabet, for a name the reader has no reason to doubt. */
export function ownName(host: string): string {
  return onName(host, (name) =>
    checkDomain(name)
      .labels.map((label) => label.unicode || label.input)
      .join("."),
  );
}

/**
 * Another site's `host[:port]`: each part in its own alphabet, but the ones
 * that could be read as something else, which stay `xn--…`. The rule is the
 * one Chromium's address bar follows (its published IDN display algorithm).
 */
export function shownName(host: string): string {
  return onName(host, safeDisplay);
}

function onName(host: string, show: (name: string) => string): string {
  // Nothing to undo in most names, and an IPv6 address is none.
  if (!/(^|\.)xn--/i.test(host)) return host;
  const [, name = host, port = ""] = /^(.*?)(:\d+)?$/.exec(host) ?? [];
  return show(name) + port;
}

/** The site of an address as it is shown (`shownName`), without `www.`; "" for what is no address. */
export function siteName(url: string): string {
  return shownName(hostOf(url)).replace(/^www\./, "");
}

/**
 * An address as it is shown: whatever spelling its writer chose, its host
 * reads as `shownName` has it, so that no letter passes for another's.
 */
export function shownAddress(url: string): string {
  const parts = /^([a-z][a-z\d+.-]*:\/\/)[^/\\?#]*(.*)$/is.exec(url);
  const host = hostOf(url);
  return parts && host ? `${parts[1]}${shownName(host)}${parts[2]}` : url;
}

/** `shownAddress` without the scheme, `www.` and a closing slash: a link's words. */
export function shortAddress(url: string): string {
  return shownAddress(url)
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/\/$/, "");
}

/** An address of this server as its people read it (`ownName`); what is copied or sent stays `url`. */
export function ownAddress(url: string): string {
  const host = hostOf(url);
  return host ? url.replace(host, ownName(host)) : url;
}

/**
 * An account elsewhere (`@name@host`) or someone's email address, its host as
 * `shownName` has it. What stands before the last `@` is theirs and is left alone.
 */
export function shownAccount(address: string): string {
  return onHostOf(address, shownName);
}

/**
 * An email address as the server keeps it (core `mail::address_spelling`):
 * lower case, and a domain written in any alphabet as mail servers have it
 * (`mei@xn--w8j2f.com`). `text` is trimmed already; `null` when its last `@` is not followed by one.
 */
export function emailSpelling(text: string): string | null {
  const [, local, typed] = /^(.+)@([^\s@:/?#\\%[\]]+)$/su.exec(text) ?? [];
  const domain = typed && hostOf(`https://${typed}`);
  if (!local || !domain || /^[\d.]+$/.test(domain)) return null;
  // Letters of ASCII only: `toLowerCase` makes the Kelvin sign an ASCII `k`.
  return `${local.replace(/[A-Z]+/g, (letters) => letters.toLowerCase())}@${domain}`;
}

/** `shownAccount` for the reader's own address: its host as `ownName` has it. */
export function ownAccount(address: string): string {
  return onHostOf(address, ownName);
}

function onHostOf(address: string, show: (host: string) => string): string {
  const at = address.lastIndexOf("@") + 1;
  return at ? address.slice(0, at) + show(address.slice(at)) : address;
}
