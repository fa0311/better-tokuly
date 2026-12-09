import { LocalFileError } from "@tokuly/core/errors";
import * as ImagePicker from "expo-image-picker";
import { askPermission } from "#/components/permission";
import type { LocalMedia } from "./posts";

function fromAsset(asset: ImagePicker.ImagePickerAsset): LocalMedia {
  const kind = asset.type === "video" ? "video" : "image";
  const contentType = asset.mimeType ?? (kind === "video" ? "video/mp4" : "image/jpeg");
  const extension = contentType.split("/")[1]?.replace("quicktime", "mov") ?? "bin";
  return {
    uri: asset.uri,
    kind,
    name: asset.fileName ?? `${kind}.${extension}`,
    contentType,
    // The picker gives milliseconds.
    duration: asset.duration ? asset.duration / 1000 : undefined,
    width: asset.width || undefined,
    height: asset.height || undefined,
  };
}

/**
 * Opens the library or the camera (`open`), and turns its failure into
 * `LocalFileError`, which `errorMessage` words: no camera on the device (an
 * emulator), an Android activity that was recreated, an iCloud photo that
 * could not be downloaded. Without it a tap on a picker that failed did nothing.
 */
export async function fromPicker<T>(open: () => Promise<T>): Promise<T> {
  try {
    return await open();
  } catch (error) {
    throw new LocalFileError("the picker failed", { cause: error });
  }
}

export type PickResult = { media: LocalMedia[] } | null;

/**
 * Photos and videos from the library. iPhone photos (HEIC) come as JPEG:
 * the server decodes those and strips what they carry. `null` when nothing
 * was picked (or the library was not allowed); rejects with `LocalFileError` when the library failed (`fromPicker`).
 */
export async function pickFromLibrary(options: {
  kinds: ("images" | "videos")[];
  limit: number;
}): Promise<PickResult> {
  // Refused, nothing is picked: `askPermission` has said how to allow it, and the camera remains.
  if (!(await askPermission("photos"))) return null;
  const result = await fromPicker(() =>
    ImagePicker.launchImageLibraryAsync({
      mediaTypes: options.kinds,
      allowsMultipleSelection: options.limit > 1,
      selectionLimit: options.limit,
      quality: 0.9,
      exif: false,
      preferredAssetRepresentationMode:
        ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
    }),
  );
  if (result.canceled) return null;
  return { media: result.assets.slice(0, options.limit).map(fromAsset) };
}
