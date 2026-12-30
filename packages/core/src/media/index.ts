/**
 * Uploads as every app runs them: the asset is created, the bytes go straight
 * to object storage (one request, or parts side by side for a large file),
 * the upload is completed — or aborted, never left half-finished — and the
 * asset's processing is waited for. Moving the bytes is the app's: it hands
 * over its own `put` (XMLHttpRequest, for its progress events). And which
 * pictures of other sites may be loaded at all: only through the instance.
 */
export { beingChecked, checkedQuery, chosenPeopleOnly, LONG_CHECK_MS } from "./check";
export { type MediaFile, mediaFile } from "./file";
export { imageUrl } from "./image";
export { learnRecordingLimit, onRecordingLimits, recordingLimit } from "./limits";
export { linkPreviewImage } from "./link-image";
export {
  type Connection,
  largestRendition,
  type PixelSize,
  startBandwidth,
} from "./playback";
export { remoteFileQuery, remoteFileShown, remoteFileState } from "./remote-file";
export {
  FIRST_SHOWING,
  type Showing,
  showingRead,
  shownAgain,
  wasNotShown,
  wasShown,
} from "./showing";
export {
  assetState,
  followedUpload,
  sentState,
  UPLOAD_START,
  type UploadProgress,
  type UploadStage,
} from "./stage";
export {
  type EditTool,
  limitsText,
  type MediaKind,
  type SurfaceRules,
  toolsFor,
} from "./surface";
export {
  abandonUpload,
  type Bytes,
  continueUpload,
  type HeldUpload,
  isPlayable,
  type PutBytes,
  processed,
  shownUpload,
  type UploadOptions,
  type UploadRequest,
  uploadBytes,
  waitForAsset,
} from "./upload";
