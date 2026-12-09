import { toast } from "sonner";
import i18n from "#/lib/i18n";

/**
 * Puts text on the clipboard, also where the async clipboard API is unavailable (older browsers,
 * a page that lost the focus). `false` when the browser refuses both ways.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
}

/**
 * Copies `text` and says how it went in a toast: `copied` (default 「コピーしました！」), or that it
 * could not be copied. Answers whether it was.
 */
export async function copyAndSay(text: string, copied?: string): Promise<boolean> {
  const t = i18n.getFixedT(null, "common");
  const done = await copyText(text);
  if (done) toast.success(copied ?? t("actions.copied"));
  else toast.error(t("actions.copyFailed"));
  return done;
}
