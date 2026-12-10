import type { CameraOutput } from "react-native-vision-camera";

/**
 * A camera output that reads QR codes and hands each one's text to `onCode`, for a `<Camera>`'s
 * `outputs`. `null` where the platform has no reader (the test runner, the web): the screen
 * then says so. Android reads with VisionCamera's barcode plugin (ML Kit), iOS with the
 * camera's own object output.
 */
export function useQrCodeOutput(_onCode: (value: string) => void): CameraOutput | null {
  return null;
}
