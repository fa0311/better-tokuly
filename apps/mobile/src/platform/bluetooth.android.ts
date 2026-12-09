import { PermissionsAndroid, Platform } from "react-native";

/**
 * Android 12 and later let the sound go to a Bluetooth headset only with BLUETOOTH_CONNECT; older
 * versions grant Bluetooth with the app. Only `./permissions` uses these.
 */
const BLUETOOTH = PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT;
const asked = () => (Platform.Version as number) >= 31;
/** Android cannot tell "not yet" from "refused" without asking: what it answered in this run. */
let answer: "granted" | "ask" | "denied" | null = null;

export async function bluetoothState(): Promise<"granted" | "ask" | "denied"> {
  if (!asked() || (await PermissionsAndroid.check(BLUETOOTH))) return "granted";
  return answer ?? "ask";
}

export async function requestBluetooth(): Promise<"granted" | "ask" | "denied"> {
  if (!asked()) return "granted";
  const result = await PermissionsAndroid.request(BLUETOOTH);
  answer =
    result === PermissionsAndroid.RESULTS.GRANTED
      ? "granted"
      : result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ? "denied"
        : "ask";
  return answer;
}
