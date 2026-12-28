import type { Values } from "@tokuly/core/answers";
import { COPY_ANSWERS, type Copied } from "@tokuly/core/copy/answers";
import { requireOptionalNativeModule } from "expo";
import { say } from "#/lib/say";

/**
 * Whether this build carries the clipboard's native module (`expo-clipboard`).
 * Builds made before it was added do not: there the copy entries are left out
 * rather than failing when pressed.
 */
export const canCopy = (): boolean => requireOptionalNativeModule("ExpoClipboard") !== null;

/** Puts `text` on the phone's clipboard; a `secret` is not shown in Android's preview of what was copied. */
export async function copyText(text: string, { secret = false } = {}): Promise<void> {
  const { setStringAsync } = await import("expo-clipboard");
  await setStringAsync(text, { android: { isSensitive: secret } });
}

/**
 * Copies `text` and says how it went: that it was copied (`what`, 「コピーしたよ！」 where nothing
 * is said of it), or that it could not be. Answers whether it was.
 */
export async function copyAndSay(
  text: string,
  what: Copied = "actions.copied",
  { values, secret }: { values?: Values; secret?: boolean } = {},
): Promise<boolean> {
  const copied = await copyText(text, { secret }).then(
    () => true,
    () => false,
  );
  say(COPY_ANSWERS, copied ? what : "actions.copyFailed", values);
  return copied;
}
