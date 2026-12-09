import { media } from "@tokuly/api";

const { AssetPurpose } = media;

/**
 * The longest video or audio each purpose takes, in seconds, as the server
 * documents it (`Asset.max_duration_seconds`, `recipe::max_duration_seconds`
 * of the media domain); long videos follow the server's setting (3 hours by
 * default). Every upload's answer carries the server's own limit, which
 * replaces the default from then on (`learnRecordingLimit`), so a camera
 * shows the server's figure before anything is recorded.
 */
const limits = new Map<media.AssetPurpose, number>([
  [AssetPurpose.CHAT_AUDIO, 5 * 60],
  [AssetPurpose.CHAT_VIDEO, 10 * 60],
  [AssetPurpose.NOTE_VIDEO, 10 * 60],
  [AssetPurpose.STORY, 60],
  [AssetPurpose.SHORT, 3 * 60],
  [AssetPurpose.AVATAR_VIDEO, 15],
  [AssetPurpose.VIDEO, 3 * 3600],
]);

const listeners = new Set<() => void>();

/** The longest recording `purpose` takes, in seconds; `undefined` for a purpose that takes none. */
export function recordingLimit(purpose: media.AssetPurpose): number | undefined {
  return limits.get(purpose);
}

/** The limit an upload's answer named for its purpose (0: none, or not a recording). */
export function learnRecordingLimit(purpose: media.AssetPurpose, seconds: number): void {
  if (seconds <= 0 || limits.get(purpose) === seconds) return;
  limits.set(purpose, seconds);
  for (const listener of listeners) listener();
}

/** Called whenever a limit changes (for `useSyncExternalStore`); returns the unsubscribe. */
export function onRecordingLimits(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
