/**
 * Uploads as every app runs them: the asset is created, the bytes go straight
 * to object storage (one request, or parts side by side for a large file),
 * the upload is completed — or aborted, never left half-finished — and the
 * asset's processing is waited for. Moving the bytes is the app's: it hands
 * over its own `put` (XMLHttpRequest, for its progress events). And which
 * pictures of other sites may be loaded at all: only through the instance.
 */
export { beingChecked, chosenPeopleOnly, LONG_CHECK_MS } from "./check";
export { type MediaFile, mediaFile } from "./file";
export { imageUrl } from "./image";
export { learnRecordingLimit, onRecordingLimits, recordingLimit } from "./limits";
export { linkPreviewImage } from "./link-image";
export { type PlainLink, plainLink } from "./link-preview";
export {
  type Connection,
  largestRendition,
  type PixelSize,
  startBandwidth,
} from "./playback";
export { remoteFileQuery, remoteFileShown, remoteFileState } from "./remote-file";
export {
  type Bytes,
  isPlayable,
  type PutBytes,
  processed,
  shownUpload,
  type UploadOptions,
  type UploadRequest,
  uploadBytes,
  waitForAsset,
} from "./upload";
