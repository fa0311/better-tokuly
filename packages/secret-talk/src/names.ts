import type { ExternalPart } from "./payload";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/heif": "heif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "audio/mp4": "m4a",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mpeg": "mp3",
};

/** A name every file system takes, for a file that leaves the talk: what was sent as a photo has none. */
export function fileNameOf({
  filename,
  contentType,
}: Pick<ExternalPart, "filename" | "contentType">): string {
  const plain = filename.replace(/[\\/:*?"<>|\p{Cc}]/gu, "_").replace(/^\.+/, "");
  return plain.slice(-100) || `Tokuly.${EXTENSIONS[contentType] ?? "bin"}`;
}
