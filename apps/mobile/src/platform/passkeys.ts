import { NativeModules } from "react-native";
import type { PasskeyCreateRequest, PasskeyGetRequest } from "react-native-passkey";

/**
 * Making and using passkeys with the phone's own sheet (`react-native-passkey`: Credential Manager on
 * Android, AuthenticationServices on iOS). The request and the answer are the standard WebAuthn JSON,
 * as the server hands it out and takes it. An installed build from before the library was added has
 * no such module: it has none.
 */
const library = () => (NativeModules.Passkey ? import("react-native-passkey") : null);

/** Whether this build, on this system, can make and use passkeys at all. */
export async function usesPasskeys(): Promise<boolean> {
  const loaded = await library();
  return loaded?.Passkey.isSupported() ?? false;
}

/** What became of the sheet. */
export type FromSheet =
  | { credentialJson: string }
  /**
   * `closed`: the person's own decision; `noPlace`: nothing on the phone keeps passkeys; `noneHere`:
   * it keeps none for this server.
   */
  | { why: "closed" | "exists" | "expired" | "noPlace" | "noneHere" | "failed" };

const WHY: Record<string, "closed" | "exists" | "expired" | "noPlace" | "noneHere"> = {
  UserCancelled: "closed",
  Interrupted: "closed",
  Aborted: "closed",
  CredentialAlreadyExists: "exists",
  TimedOut: "expired",
  NoCreateOption: "noPlace",
  NoCredentials: "noneHere",
};

type Library = typeof import("react-native-passkey")["Passkey"];

async function sheet(open: (library: Library) => Promise<unknown>): Promise<FromSheet> {
  const loaded = await library();
  if (!loaded) return { why: "failed" };
  try {
    return { credentialJson: JSON.stringify(await open(loaded.Passkey)) };
  } catch (thrown) {
    // The library throws plain objects, not errors.
    const { error } = thrown as { error?: string };
    return { why: WHY[error ?? ""] ?? "failed" };
  }
}

/** Makes a passkey for `optionsJson` (`PublicKeyCredentialCreationOptions`). */
export const makePasskey = (optionsJson: string): Promise<FromSheet> =>
  sheet((library) => library.create(JSON.parse(optionsJson) as PasskeyCreateRequest));

/** Asks for one of the server's passkeys, for `optionsJson` (`PublicKeyCredentialRequestOptions`). */
export const askForPasskey = (optionsJson: string): Promise<FromSheet> =>
  sheet((library) => library.get(JSON.parse(optionsJson) as PasskeyGetRequest));
