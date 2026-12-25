/**
 * Host names in any alphabet inside a text, read as the server reads them
 * (`backend/crates/core/src/links.rs`): letters, digits, marks, `-` and `.`
 * right behind the scheme. Apart from `findLinks`, so that a page that only
 * asks whether a text may hold an own link does not load linkify.
 */

import { hostOf } from "./own";

/** The most characters a host name has (RFC 1035, section 2.3.4). */
const MAX_HOST = 253;
const ADDRESS = /(https?:\/\/)([\p{L}\p{M}\p{N}.-]+)/giu;
const ASCII = /^\p{ASCII}*$/u;
/** A top-level domain with text glued to it: none mixes ASCII letters with others. */
// Not with the `i` flag: `s` and `k` are then among `\P{ASCII}`, as the lower case of `ſ` and `K`.
const GLUED = /^[A-Za-z]{2,}(?=\P{ASCII})/u;
/**
 * The same where the text behind the name has a dot of its own (`https://ゆき.comを見て.次`): only
 * before scripts that are written without spaces, and Korean, whose particles follow a name.
 */
const GLUED_PROSE =
  /^[a-z]{2,}(?=[\u3005-\u3007\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff])/i;

/** `run` without the text glued behind the name in it. */
function nameIn(run: string): string {
  const labels = run.replace(/[.-]+$/, "").split(".");
  const last = labels.length - 1;
  const prose = /^\P{ASCII}/u.test(labels[last] ?? "");
  for (let at = 1; at <= last; at++) {
    const label = labels[at] ?? "";
    const tld = (at === last && GLUED.exec(label)) || (prose && GLUED_PROSE.exec(label));
    if (tld) return [...labels.slice(0, at), tld[0]].join(".");
  }
  return labels.join(".");
}

/** Whether the URL standard takes `name` as a host. */
const isHost = (name: string) => URL.canParse(`https://${name}`);

/**
 * `text` with the hosts in other alphabets written as ASCII letters of the
 * same length, so that linkify's rules hold for them and its positions are
 * the text's.
 */
export function withAsciiHosts(text: string): string {
  if (ASCII.test(text)) return text;
  return text.replace(ADDRESS, (whole, scheme: string, run: string) => {
    if (ASCII.test(run)) return whole;
    const name = nameIn([...run.slice(0, 2 * MAX_HOST)].slice(0, MAX_HOST).join(""));
    if (ASCII.test(name) || !name.includes(".") || !isHost(name)) return whole;
    return (
      scheme +
      name.replace(/\P{ASCII}/gu, (char) => "x".repeat(char.length)) +
      run.slice(name.length)
    );
  });
}

/**
 * Whether `text` may hold a link to the site at `origin`, in either spelling
 * of its name: a search that costs little, for the many texts without one.
 */
export function mayHaveOwnLink(text: string, origin: string): boolean {
  if (!text.includes("://")) return false;
  const host = hostOf(origin);
  const hostname = host.replace(/:\d+$/, "");
  if (text.toLowerCase().includes(host)) return true;
  if (!hostname.split(".").some((label) => label.startsWith("xn--")) || ASCII.test(text))
    return false;
  return [...text.matchAll(ADDRESS)].some(([, , run = ""]) => {
    const name = nameIn(run);
    return !ASCII.test(name) && isHost(name) && hostOf(`https://${name}`) === hostname;
  });
}
