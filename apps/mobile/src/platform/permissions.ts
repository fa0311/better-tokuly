import * as ImagePicker from "expo-image-picker";
import { Linking } from "react-native";
import { VisionCamera } from "react-native-vision-camera";
import { bluetoothState, requestBluetooth } from "./bluetooth";
import { contactsState, requestContacts } from "./contacts";
import { galleryState, requestGallery } from "./gallery";
import {
  askBackgroundAccess,
  askForegroundAccess,
  type LocationAccess,
  readLocationAccess,
} from "./location";
import { askPushPermission, readPushPermission } from "./notifications";

/**
 * The device's permissions: the only module that reads them and asks the system for them. A
 * feature asks through `askPermission` (`#/components/permission`), which explains first and shows
 * the refused state with the way to the system settings; the lint rule
 * `lint/no-permission-request.grit` keeps the platform's calls here (docs/develop/ui.md,
 * "Permissions and the first run"). The web has the same names in `src/lib/permissions.ts`.
 */

/** What can be asked for. (The web has location, camera, microphone, notifications and motion.) */
export type PermissionKind =
  | "location"
  | "backgroundLocation"
  | "camera"
  | "microphone"
  | "notifications"
  | "photos"
  | "savePhotos"
  | "bluetooth"
  | "contacts";

/**
 * `granted`: works without asking. `ask`: the system would prompt. `denied`: refused, only the
 * system settings change it. `unsupported`: this device has no such thing (location services
 * switched off count here: the settings turn them on).
 */
export type PermissionState = "granted" | "ask" | "denied" | "unsupported";

function ofLocation(access: LocationAccess, background: boolean): PermissionState {
  if (!access.servicesEnabled) return "unsupported";
  if (access.foreground !== "granted") return access.foreground === "denied" ? "denied" : "ask";
  if (!background) return "granted";
  // Android 11+ sends "always" to the settings page; a "no" there cannot be told from "not yet".
  return access.background ? "granted" : "ask";
}

function ofVision(status: string): PermissionState {
  if (status === "authorized") return "granted";
  return status === "not-determined" ? "ask" : "denied";
}

function ofPicker(response: ImagePicker.PermissionResponse): PermissionState {
  if (response.granted) return "granted";
  return response.canAskAgain ? "ask" : "denied";
}

/** The permission's state, without prompting. */
export async function permissionState(kind: PermissionKind): Promise<PermissionState> {
  switch (kind) {
    case "location":
    case "backgroundLocation":
      return ofLocation(await readLocationAccess(), kind === "backgroundLocation");
    case "camera":
      return ofVision(VisionCamera.cameraPermissionStatus);
    case "microphone":
      return ofVision(VisionCamera.microphonePermissionStatus);
    case "notifications": {
      const push = await readPushPermission();
      return push === "undetermined" ? "ask" : push;
    }
    case "photos":
      return ofPicker(await ImagePicker.getMediaLibraryPermissionsAsync());
    case "savePhotos":
      return galleryState();
    case "bluetooth":
      return bluetoothState();
    case "contacts":
      return contactsState();
  }
}

/** Opens the system's prompt. Only `askPermission` calls this, from a tap on our explanation. */
export async function requestPermission(kind: PermissionKind): Promise<PermissionState> {
  switch (kind) {
    case "location":
      return ofLocation(await askForegroundAccess(), false);
    case "backgroundLocation": {
      const foreground = await askForegroundAccess();
      if (foreground.foreground !== "granted") return ofLocation(foreground, false);
      return ofLocation(await askBackgroundAccess(), true);
    }
    case "camera":
      await VisionCamera.requestCameraPermission();
      return ofVision(VisionCamera.cameraPermissionStatus);
    case "microphone":
      await VisionCamera.requestMicrophonePermission();
      return ofVision(VisionCamera.microphonePermissionStatus);
    case "notifications": {
      const push = await askPushPermission();
      return push === "undetermined" ? "ask" : push;
    }
    case "photos":
      return ofPicker(await ImagePicker.requestMediaLibraryPermissionsAsync());
    case "savePhotos":
      return requestGallery();
    case "bluetooth":
      return requestBluetooth();
    case "contacts":
      return requestContacts();
  }
}

/** The app's page of the system settings, where a refused permission is turned on again. */
export function openPermissionSettings(): Promise<void> {
  return Linking.openSettings();
}
