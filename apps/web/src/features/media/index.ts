/**
 * Adding media, the same way on every surface (docs/develop/ui.md, "Adding media"):
 * `useAddMedia` (the sheet with 撮る, ライブラリから選ぶ and ファイル, the general camera and the
 * editor) with the surface's `MediaRules`; `CutoutEditor` for the stamp maker; the camera parts
 * (`LiveVideo`, `ShutterButton`, `SwitchCameraButton`, `CameraPermission`, `useCameraAccess`)
 * and the stream helpers for the capture screens of their own (いまの瞬間, the POV camera).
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
export {
  acceptOf,
  admits,
  type EditTool,
  type Facing,
  kindOf,
  type MediaKind,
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
