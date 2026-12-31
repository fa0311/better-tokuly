import type { Values } from "@tokuly/core/answers";
import { COPY_ANSWERS, type Copied } from "@tokuly/core/copy/answers";
import { say } from "#/lib/say";

/**
 * Puts text on the clipboard, also where the async clipboard API is unavailable (older browsers,
 * a page that lost the focus). `false` when the browser refuses both ways.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Selecting the text takes the focus from the button that was pressed: it gets it back.
    const had = document.activeElement;
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (had instanceof HTMLElement) had.focus({ preventScroll: true });
    return copied;
  }
}

/**
 * Copies `text` and says how it went: that it was copied (`what`, 「コピーしたよ！」 where nothing
 * is said of it), or that it could not be. Answers whether it was.
 */
export async function copyAndSay(
  text: string,
  what: Copied = "actions.copied",
  values?: Values,
): Promise<boolean> {
  const copied = await copyText(text);
  say(COPY_ANSWERS, copied ? what : "actions.copyFailed", values);
  return copied;
}
