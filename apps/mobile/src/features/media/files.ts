import * as DocumentPicker from "expo-document-picker";
import { fromPicker } from "./pick";

export interface PickedFile {
  uri: string;
  name: string;
  /** The type the system named, when it did. */
  contentType?: string;
  size?: number;
}

/**
 * One file that is not a picture or a video (an export to import, a theme), from the system's
 * file chooser, copied where the app may read it: the app's counterpart of the web's
 * `useFilePicker`. Photos and videos come through `useAddMedia` instead. `null` when nothing
 * was chosen; rejects with `LocalFileError` when the chooser failed.
 */
export async function pickFile(options: { types?: string[] } = {}): Promise<PickedFile | null> {
  const picked = await fromPicker(() =>
    DocumentPicker.getDocumentAsync({
      type: options.types ?? "*/*",
      copyToCacheDirectory: true,
      multiple: false,
    }),
  );
  const file = picked.canceled ? undefined : picked.assets[0];
  if (!file) return null;
  return { uri: file.uri, name: file.name, contentType: file.mimeType, size: file.size };
}
