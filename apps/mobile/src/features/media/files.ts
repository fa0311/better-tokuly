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
 * Files that are not photos or videos of the library (an export to import, a theme, finished
 * stamps), from the system's file chooser, copied where the app may read them: the app's
 * counterpart of the web's `useFilePicker`. Photos and videos come through `useAddMedia` instead.
 * Empty when nothing was chosen; rejects with `LocalFileError` when the chooser failed.
 */
export async function pickFiles(
  options: { types?: string[]; multiple?: boolean } = {},
): Promise<PickedFile[]> {
  const picked = await fromPicker(() =>
    DocumentPicker.getDocumentAsync({
      type: options.types ?? "*/*",
      copyToCacheDirectory: true,
      multiple: options.multiple ?? false,
    }),
  );
  if (picked.canceled) return [];
  return picked.assets.map((file) => ({
    uri: file.uri,
    name: file.name,
    contentType: file.mimeType,
    size: file.size,
  }));
}

/** One file, as `pickFiles`; `null` when nothing was chosen. */
export async function pickFile(options: { types?: string[] } = {}): Promise<PickedFile | null> {
  return (await pickFiles(options))[0] ?? null;
}
