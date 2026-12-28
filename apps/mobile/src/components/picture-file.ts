import { File, Paths } from "expo-file-system";

/** What a drawing of `react-native-svg` can be asked for: its PNG, in base64. */
export type PictureHandle = {
  toDataURL(callback: (base64: string) => void, options?: object): void;
};

/** The drawing as a PNG file of the app's cache, `size` pixels large, ready for the gallery or the system's share sheet. */
export async function pictureFile(
  picture: PictureHandle,
  name: string,
  size: { width: number; height: number },
): Promise<string> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const late = setTimeout(() => reject(new Error("picture export timed out")), 15_000);
    picture.toDataURL((data) => {
      clearTimeout(late);
      resolve(data);
    }, size);
  });
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(base64, { encoding: "base64" });
  return file.uri;
}
