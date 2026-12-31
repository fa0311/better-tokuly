/**
 * Adding media, the same way on every surface (docs/develop/ui.md, "Adding media"):
 * `useAddMedia` (the sheet with 撮る, ライブラリから選ぶ and ファイル, the general camera and the
 * editor) with the surface's `MediaRules`; `CutoutEditor` for the stamp maker; the camera parts
 * (`LiveVideo`, `ShutterButton`, `SwitchCameraButton`, `CameraPermission`, `useCameraAccess`)
 * and the stream helpers for the capture screens of their own (いまの瞬間, the POV camera).
 *
 * And showing them: `MediaViewer`, the one viewer that fills the screen, with `useMediaViewer` for a
 * list that stays the same and `pictureItems` for pictures that are no attachment.
 */
export { type AddMedia, type AddMediaOptions, useAddMedia, useLimitsText } from "./add-media";
export {
  type CameraAccess,
  CameraPermission,
  LibraryButton,
  LiveVideo,
  ShutterButton,
  SwitchCameraButton,
  useCameraAccess,
} from "./camera-parts";
export { CutoutEditor } from "./cutout";
export { useFilePicker } from "./file-picker";
export { useRecordingClock } from "./recording-clock";
export {
  acceptOf,
  admits,
  type Facing,
  kindOf,
  type MediaRules,
  videoLimitOf,
} from "./rules";
export {
  cameraFailure,
  cameraSupported,
  extensionOfType,
  openCamera,
  snap,
  stopStream,
  videoRecordingType,
} from "./stream";
export { trimVideo } from "./trim";
export {
  MediaViewer,
  pictureItems,
  useMediaViewer,
  type ViewerItem,
  type ViewerProps,
  viewerLoaded,
} from "./viewer";
