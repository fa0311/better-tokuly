import { requireOptionalNativeModule } from "expo";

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
