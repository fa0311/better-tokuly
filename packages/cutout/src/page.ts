import type {
  CutoutCall,
  CutoutCalls,
  CutoutMessage,
  CutoutSettings,
  EncodedPicture,
} from "./protocol.js";
import { CutoutStage } from "./stage.js";

/**
 * The page the phone app shows in a web view: the stage alone, filling it, driven by the app's
 * own controls. The app bundles this file into one HTML string
 * (`apps/mobile/scripts/cutout-page.js`); it loads nothing and reaches no network. The app calls
 * `window.cutout(call)`; answers and changes go back through `ReactNativeWebView`.
 */

declare global {
  interface Window {
    cutout(call: CutoutCall): void;
    ReactNativeWebView: { postMessage(message: string): void };
  }
}

const tell = (message: CutoutMessage) =>
  window.ReactNativeWebView.postMessage(JSON.stringify(message));

const canvas = document.createElement("canvas");
const ring = document.createElement("span");
document.body.append(canvas, ring);

let stage: CutoutStage | null = null;
let settings: CutoutSettings | null = null;

function toBlob({ type, base64 }: EncodedPicture): Blob {
  const bytes = Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0));
  return new Blob([bytes], { type });
}

function fromBlob(blob: Blob): Promise<EncodedPicture> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const url = String(reader.result);
      resolve({ type: blob.type, base64: url.slice(url.indexOf(",") + 1) });
    };
    reader.readAsDataURL(blob);
  });
}

function loaded(): CutoutStage {
  if (!stage) throw new Error("no picture is loaded");
  return stage;
}

/** Each call may take its time: the answer is sent once it is there. */
type Handlers = {
  [Name in keyof CutoutCalls]: (
    ...input: Parameters<CutoutCalls[Name]>
  ) => ReturnType<CutoutCalls[Name]> | Promise<ReturnType<CutoutCalls[Name]>>;
};

const handlers: Handlers = {
  async load(input) {
    stage?.dispose();
    settings = input.settings;
    const { light, dark } = input.checker;
    document.body.style.background = `repeating-conic-gradient(${dark} 0% 25%, ${light} 0% 50%) 0 0 / 24px 24px`;
    stage = new CutoutStage(canvas, {
      frame: input.frame,
      settings: input.settings,
      onState: (state) => tell({ type: "state", state }),
      onCursor: (point) => {
        const painting = settings?.tool === "erase" || settings?.tool === "restore";
        ring.style.display = point && painting ? "block" : "none";
        if (!point || !settings) return;
        ring.style.left = `${(point.x / canvas.width) * 100}%`;
        ring.style.top = `${(point.y / canvas.height) * 100}%`;
        ring.style.width = `${(settings.brush / canvas.width) * 100}%`;
        ring.style.height = `${(settings.brush / canvas.height) * 100}%`;
      },
    });
    await stage.load(toBlob(input.picture));
  },
  set(next) {
    settings = next;
    loaded().set(next);
  },
  undo: () => loaded().undo(),
  redo: () => loaded().redo(),
  reset: () => loaded().reset(),
  fit: () => loaded().fit(),
  zoom: (factor) => loaded().zoom(factor),
  jpeg: async () => fromBlob(await loaded().jpeg()),
  cutSubject: (mask) => loaded().cutSubject(toBlob(mask)),
  cutColour: () => loaded().cutColour(),
  export: async () => {
    // The app's own steps after this one (turning, cutting to a frame) keep a PNG's transparency.
    const picture = await loaded().export("image/png");
    return picture && (await fromBlob(picture));
  },
};

window.cutout = async ({ id, name, input }) => {
  try {
    const value = await (handlers[name] as (input: unknown) => unknown)(input);
    tell({ type: "answer", id, value: value ?? null });
  } catch {
    tell({ type: "failed", id });
  }
};

tell({ type: "ready" });
