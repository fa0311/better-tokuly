import { useCallback, useRef } from "react";
import {
  type CameraOutput,
  isScannedCode,
  type ScannedObject,
  type ScannedObjectType,
  useObjectOutput,
} from "react-native-vision-camera";

const TYPES: ScannedObjectType[] = ["qr"];

/** QR codes read by the camera's own object output (AVFoundation), which only iOS has. */
export function useQrCodeOutput(onCode: (value: string) => void): CameraOutput | null {
  const latest = useRef(onCode);
  latest.current = onCode;
  const onObjectsScanned = useCallback((objects: ScannedObject[]) => {
    for (const object of objects)
      if (isScannedCode(object) && object.value) latest.current(object.value);
  }, []);
  return useObjectOutput({ types: TYPES, onObjectsScanned });
}
