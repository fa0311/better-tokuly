/**
 * Takes out of an error what could say whom it happened to. The server does the same again
 * (`backend/crates/admin/src/client_errors/scrub.rs`); `scrub-cases.json` holds both to the
 * same answers.
 */

const MAX_MESSAGE = 500;
const MAX_STACK = 8000;
const MAX_FRAMES = 40;

/** What closes a quotation, by what opens it. */
const QUOTES: Record<string, string> = {
  '"': '"',
  "'": "'",
  "`": "`",
  "「": "」",
  "『": "』",
  "“": "”",
  "‘": "’",
};

const isWord = (char: string | undefined) => char !== undefined && /[0-9A-Za-z]/u.test(char);

/** `text` with every quotation emptied; one that never closes takes the rest with it. */
function withoutQuotations(text: string): string {
  const chars = [...text];
  let out = "";
  let close: string | undefined;
  chars.forEach((char, i) => {
    // The apostrophe of "Can't" neither opens nor closes.
    const apostrophe = char === "'" && isWord(chars[i - 1]) && isWord(chars[i + 1]);
    if (close !== undefined) {
      if (char !== close || apostrophe) return;
      out += char;
      close = undefined;
    } else if (Object.hasOwn(QUOTES, char) && !apostrophe) {
      close = QUOTES[char];
      out += `${char}…`;
    } else out += char;
  });
  return out;
}

/**
 * `text` without what could name a person or a place: quoted text, words that hold an address, a
 * handle or a path, everything that is not plain ASCII (what people write here mostly is not),
 * long tokens and IDs, and every number.
 */
export function scrubMessage(text: string): string {
  return withoutQuotations(text)
    .replace(/[^\s"'`「」『』“”‘’]*[@/\\][^\s"'`「」『』“”‘’]*/gu, "<redacted>")
    .replace(/[^\p{ASCII}…「」『』“”‘’]+/gu, "…")
    .replace(/…{2,}/gu, "…")
    .replace(/[0-9A-Za-z_-]{12,}/gu, (token) =>
      token.length >= 32 || /[0-9]/u.test(token) ? "<redacted>" : token,
    )
    .replace(/[0-9]+/gu, "0")
    .slice(0, MAX_MESSAGE);
}

/** An error's class (`TypeError`, `java.lang.IllegalStateException`); anything else is `Error`. */
export const scrubName = (name: string) =>
  /^[A-Za-z_$][\w$.]{0,99}$/u.test(name) ? name : "Error";

/** A system and its version (`Android 15`); anything else is left out. */
export const scrubOs = (os: string) =>
  /^[A-Za-z]{1,20}(?: [0-9]{1,4}(?:\.[0-9]{1,4}){0,3})?$/u.test(os) ? os : "";

/** `at name (file:1:2)`, `at file:1:2` and Hermes' `at name (address at file:1:2)`. */
const V8_FRAME =
  /^at (?:(?:async |new )*([^\s()]+)(?: \[as [^\]\s]+\])? \((address at )?([^\s()]+?)((?::[0-9]{1,9}){1,2})\)|(address at )?([^\s()]+?)((?::[0-9]{1,9}){1,2}))$/u;
/** `name@file:1:2` (Firefox, Safari). */
const GECKO_FRAME = /^([^\s@]*)@([^\s@]+?)((?::[0-9]{1,9}){1,2})$/u;
/** `at package.Class.method(File.kt:12)` (Android). */
const JVM_FRAME = /^at ([\w$.<>-]+)\((?:([\w$-]+\.(?:kt|java))(?::([0-9]{1,9}))?|[^()]*)\)$/u;

const cleanFunction = (name: string) => (/^[\w$.<>#]{1,120}$/u.test(name) ? name : "<anonymous>");

/**
 * A program's own file by its name, and the web's under `/assets/`; `undefined` for any other
 * address (a page's, say, which may name whom it shows).
 */
function programFile(address: string): string | undefined {
  const path = address.replace(/[?#].*$/u, "");
  const file = /(?:^|[/\\])([\w$.+-]{1,100}\.(?:js|mjs|cjs|jsx|ts|tsx|bundle|jsbundle|hbc))$/u.exec(
    path,
  )?.[1];
  return file && path.endsWith(`/assets/${file}`) ? `/assets/${file}` : file;
}

function cleanFrame(line: string): string | undefined {
  const jvm = JVM_FRAME.exec(line);
  if (jvm?.[1]?.includes(".")) {
    const at = jvm[2] ? `${jvm[2]}${jvm[3] ? `:${jvm[3]}` : ""}` : "Unknown Source";
    return `at ${jvm[1].slice(0, 200)}(${at})`;
  }
  const v8 = V8_FRAME.exec(line);
  const gecko = v8 ? null : GECKO_FRAME.exec(line);
  if (!v8 && !gecko) return undefined;
  const file = programFile(v8?.[3] ?? v8?.[6] ?? gecko?.[2] ?? "");
  if (!file) return undefined;
  const name = cleanFunction(v8?.[1] ?? gecko?.[1] ?? "");
  const bytecode = v8?.[2] ?? v8?.[5] ?? "";
  return `at ${name} (${bytecode}${file}${v8?.[4] ?? v8?.[7] ?? gecko?.[3]})`;
}

/**
 * The frames of a stack: function names and positions in the program's own files, each written
 * `at name (file:line:column)`. What is not such a frame goes: the first lines of a stack repeat
 * the message, and a script in a page is named by the page's address.
 */
export function scrubStack(stack: string): string {
  const frames: string[] = [];
  let length = 0;
  for (const line of stack.split("\n")) {
    const frame = cleanFrame(line.trim());
    if (!frame) continue;
    length += frame.length + 1;
    if (frames.length >= MAX_FRAMES || length > MAX_STACK) break;
    frames.push(frame);
  }
  return frames.join("\n");
}
