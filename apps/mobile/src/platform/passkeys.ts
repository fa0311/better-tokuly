import { NativeModules } from "react-native";
import type { PasskeyCreateRequest } from "react-native-passkey";

/**
 * Making a passkey with the phone's own sheet (`react-native-passkey`: Credential Manager on
 * Android, AuthenticationServices on iOS). The request and the answer are the standard WebAuthn JSON,
 * as the server hands it out and takes it. An installed build from before the library was added has
 * no such module: it makes none.
 */
const library = () => (NativeModules.Passkey ? import("react-native-passkey") : null);

/** Whether this build, on this system, can make passkeys at all. */
export async function makesPasskeys(): Promise<boolean> {
  const loaded = await library();
  return loaded?.Passkey.isSupported() ?? false;
}

/** What became of the sheet. */
export type MadePasskey =
  | { credentialJson: string }
  /** `closed`: the person's own decision; `noPlace`: nothing on the phone keeps passkeys. */
  | { why: "closed" | "exists" | "expired" | "noPlace" | "failed" };

const WHY: Record<string, "closed" | "exists" | "expired" | "noPlace"> = {
  UserCancelled: "closed",
  Interrupted: "closed",
  Aborted: "closed",
  CredentialAlreadyExists: "exists",
  TimedOut: "expired",
  NoCreateOption: "noPlace",
};

/** Makes a passkey for `optionsJson` (`PublicKeyCredentialCreationOptions`). */
export async function makePasskey(optionsJson: string): Promise<MadePasskey> {
  const loaded = await library();
  if (!loaded) return { why: "failed" };
  try {
    const request = JSON.parse(optionsJson) as PasskeyCreateRequest;
    return { credentialJson: JSON.stringify(await loaded.Passkey.create(request)) };
  } catch (thrown) {
    // The library throws plain objects, not errors.
    const { error } = thrown as { error?: string };
    return { why: WHY[error ?? ""] ?? "failed" };
  }
}
