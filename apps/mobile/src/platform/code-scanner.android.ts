import type { CameraOutput } from "react-native-vision-camera";
import {
  type TargetBarcodeFormat,
  useBarcodeScannerOutput,
} from "react-native-vision-camera-barcode-scanner";

const FORMATS: TargetBarcodeFormat[] = ["qr-code"];

/** QR codes read by VisionCamera's barcode plugin (ML Kit, on the device). */
export function useQrCodeOutput(onCode: (value: string) => void): CameraOutput | null {
  return useBarcodeScannerOutput({
    barcodeFormats: FORMATS,
    onBarcodeScanned(barcodes) {
      for (const barcode of barcodes) if (barcode.rawValue) onCode(barcode.rawValue);
    },
    // A frame that could not be read is followed by the next one.
    onError() {},
  });
}
