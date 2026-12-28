import { common, create, identity } from "@tokuly/api";
import * as Application from "expo-application";
import { randomUUID } from "expo-crypto";
import * as Device from "expo-device";
import { getCalendars, getLocales } from "expo-localization";
import { Platform } from "react-native";
import { readSecure, writeSecure } from "./secure-storage";

export const DEVICE_ID_KEY = "tokuly.deviceId";
let deviceIdValue: Promise<string> | null = null;

/**
 * A random ID for this install, kept in secure storage: the server
 * de-duplicates sessions and counts the accounts of a device by it.
 */
export function deviceId(): Promise<string> {
  deviceIdValue ??= (async () => {
    const stored = await readSecure(DEVICE_ID_KEY);
    if (stored) return stored;
    const id = randomUUID();
    await writeSecure(DEVICE_ID_KEY, id);
    return id;
  })();
  return deviceIdValue;
}

export const platform: common.Platform =
  Platform.OS === "ios" ? common.Platform.IOS : common.Platform.ANDROID;

export const apiClientKind = Platform.OS === "ios" ? "ios" : "android";

export const appVersion = Application.nativeApplicationVersion ?? "dev";

/** `ios` or `android`, as an error report names the app. */
export const osKind: "ios" | "android" = Platform.OS === "ios" ? "ios" : "android";

/** The model as its maker sells it (`Pixel 9`), when the phone says. */
export const deviceModel: string | null = Device.modelName;

/** The system and its version (`Android 15`, `iOS 19.1`). */
export const osName =
  `${Platform.OS === "ios" ? "iOS" : "Android"} ${Device.osVersion ?? ""}`.trim();

/** The kind of device, as far as a phone and a tablet differ. */
export const deviceClass: "phone" | "tablet" =
  Device.deviceType === Device.DeviceType.TABLET ? "tablet" : "phone";

/** The time zone this phone is set to. */
export function deviceZone(): string {
  return getCalendars()[0]?.timeZone ?? "Asia/Tokyo";
}

/** What a sign-in tells the server about this device (shown in the account's device list). */
export async function clientInfo(): Promise<identity.ClientInfo> {
  return create(identity.ClientInfoSchema, {
    platform,
    deviceName: Device.deviceName ?? Device.modelName ?? Platform.OS,
    appVersion,
    deviceId: await deviceId(),
    locale: getLocales()[0]?.languageTag ?? "ja-JP",
    timeZone: deviceZone(),
  });
}
