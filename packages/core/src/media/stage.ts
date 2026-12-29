import type { media } from "@tokuly/api";
import { beingChecked } from "./check";
import { shownUpload } from "./upload";

/** How far an upload is, as the veil over its preview says it. */
export type UploadStage = "uploading" | "processing" | "checking";

export interface UploadProgress {
  stage: UploadStage;
  /** 0..1 while the bytes go up. */
  progress: number;
}

export const UPLOAD_START: UploadProgress = { stage: "uploading", progress: 0 };

/** Where an upload is once `sent` (0..1) of its bytes are up. */
export const sentState = (sent: number): UploadProgress => ({
  stage: sent < 1 ? "uploading" : "processing",
  progress: sent,
});

/** Where it is by what the server says of the asset. */
export const assetState = (asset: Pick<media.Asset, "check">): UploadProgress => ({
  stage: beingChecked(asset) ? "checking" : "processing",
  progress: 1,
});

/**
 * The options of one upload whose way is shown by `show`, and `leave` for when its screen is left: it goes on
 * then, unless it is withheld (`shownUpload`).
 */
export function followedUpload(show: (state: UploadProgress) => void) {
  show(UPLOAD_START);
  const { signal, onUpdate, leave } = shownUpload((asset) => show(assetState(asset)));
  return {
    options: { onProgress: (sent: number) => show(sentState(sent)), onUpdate, signal },
    leave,
  };
}
