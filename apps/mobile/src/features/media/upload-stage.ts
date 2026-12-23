import type { media } from "@tokuly/api";
import { beingChecked, shownUpload } from "@tokuly/core/media";
import { useEffect, useRef, useState } from "react";
import type { UploadStage } from "#/components/being-checked";

/** The props of an `UploadVeil`. */
export interface UploadState {
  stage: UploadStage;
  /** 0..1 while the bytes go up. */
  progress: number;
}

export const UPLOAD_START: UploadState = { stage: "uploading", progress: 0 };

/** Where an upload is once `sent` (0..1) of its bytes are up. */
export const sentState = (sent: number): UploadState => ({
  stage: sent < 1 ? "uploading" : "processing",
  progress: sent,
});

/** Where it is by what the server says of the asset. */
export const assetState = (asset: media.Asset): UploadState => ({
  stage: beingChecked(asset) ? "checking" : "processing",
  progress: 1,
});

/**
 * One picture on its way, for the `UploadVeil` over its preview: `begin()` before it goes up gives
 * the options of its upload. Left with the screen, it goes on unless it is withheld (`shownUpload`).
 */
export function useUploadState() {
  const [state, setState] = useState(UPLOAD_START);
  const upload = useRef<ReturnType<typeof shownUpload>>(undefined);
  useEffect(() => () => upload.current?.leave(), []);
  return {
    state,
    begin() {
      setState(UPLOAD_START);
      const started = shownUpload((asset) => setState(assetState(asset)));
      upload.current = started;
      return {
        onProgress: (sent: number) => setState(sentState(sent)),
        onUpdate: started.onUpdate,
        signal: started.signal,
      };
    },
    /** Nothing goes up: only the server works on it. */
    process: () => setState(sentState(1)),
  };
}
