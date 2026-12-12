import { loadNow } from "#/lib/load-module";

/** Reads the QR codes in the frame a video shows. */
export type QrReader = (frame: HTMLVideoElement) => Promise<string[]>;

interface Detector {
  detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}
interface DetectorClass {
  new (options: { formats: string[] }): Detector;
  getSupportedFormats(): Promise<string[]>;
}

const reading =
  (detector: Detector): QrReader =>
  async (frame) =>
    (await detector.detect(frame)).map((code) => code.rawValue);

/**
 * The browser's own `BarcodeDetector` where it reads QR codes (Chrome on Android, Safari on
 * macOS), otherwise the same API from `barcode-detector` (zxing-cpp in WebAssembly): Safari on
 * iOS, Firefox and desktop Chrome have none. The WebAssembly comes from this site, never the
 * library's default CDN.
 */
export async function qrReader(): Promise<QrReader> {
  const native = (globalThis as { BarcodeDetector?: DetectorClass }).BarcodeDetector;
  if (native) {
    const formats = await native.getSupportedFormats().catch((): string[] => []);
    if (formats.includes("qr_code")) return reading(new native({ formats: ["qr_code"] }));
  }
  const [{ BarcodeDetector, prepareZXingModule }, { default: wasm }] = await loadNow(() =>
    Promise.all([
      import("barcode-detector/ponyfill"),
      import("zxing-wasm/reader/zxing_reader.wasm?url"),
    ]),
  );
  prepareZXingModule({
    overrides: {
      locateFile: (path: string, prefix: string) => (path.endsWith(".wasm") ? wasm : prefix + path),
    },
  });
  return reading(new BarcodeDetector({ formats: ["qr_code"] }));
}
