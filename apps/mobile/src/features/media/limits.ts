import type { media } from "@tokuly/api";
import { onRecordingLimits, recordingLimit } from "@tokuly/core/media";
import { useSyncExternalStore } from "react";

/**
 * The longest recording `purpose` takes, in seconds (0 for a purpose that takes none): the
 * server's figure, which every upload's answer carries (`@tokuly/core/media`). Longer ones fail
 * with MEDIA_TOO_LONG.
 */
export function useRecordingLimit(purpose: media.AssetPurpose): number {
  return useSyncExternalStore(onRecordingLimits, () => recordingLimit(purpose) ?? 0);
}
