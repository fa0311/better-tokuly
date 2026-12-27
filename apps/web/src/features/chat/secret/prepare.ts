/**
 * Makes a picked or recorded file ready for a secret talk, in this browser: what it says about its
 * owner is taken out, and a small picture is made of a photo or a video. In an ordinary talk the
 * server does both, but it cannot read these. Loaded when the first file is sent.
 */
import { BlobWriter } from "@tokuly/secret-talk/blobs";
import {
  BlobSource,
  CannotClean,
  cleanImage,
  cleanMedia,
  MAX_PHOTO,
  type StreamTargetChunk,
} from "@tokuly/secret-talk/clean";
import type { PreparedFile } from "@tokuly/secret-talk/client";
import { type OutgoingFile, toJpeg } from "../attachments";

/** The longest edge of a preview, in pixels: a bubble on a dense screen is not much more. */
const PREVIEW_EDGE = 640;
const PREVIEW_QUALITY = 0.7;
/** A video's picture is taken here, in seconds: the first frame is often black. */
const POSTER_AT = 0.1;

const bytesOf = async (blob: Blob) => new Uint8Array(await blob.arrayBuffer());

/** `source` scaled down, as a JPEG. What is transparent becomes white. */
async function smallJpeg(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, PREVIEW_EDGE / Math.max(width, height, 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", PREVIEW_QUALITY),
  );
  return blob ? bytesOf(blob) : undefined;
}

async function imagePreview(photo: Blob): Promise<Uint8Array | undefined> {
  const bitmap = await createImageBitmap(photo, { imageOrientation: "from-image" });
  try {
    return await smallJpeg(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

/** A frame near a video's start; none from a video this browser does not play. */
function videoPreview(address: string): Promise<Uint8Array | undefined> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const done = (preview?: Uint8Array) => {
      clearTimeout(timer);
      video.removeAttribute("src");
      video.load();
      resolve(preview);
    };
    const timer = setTimeout(done, 10_000);
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onerror = () => done();
    video.onloadeddata = () => {
      video.currentTime = Math.min(POSTER_AT, (video.duration || 0) / 2);
    };
    video.onseeked = () =>
      void smallJpeg(video, video.videoWidth, video.videoHeight).then(done, () => done());
    video.src = address;
  });
}

/** A photo as it was picked, or encoded again where it cannot be taken apart. */
async function cleanPhoto({ file, name }: OutgoingFile) {
  try {
    if (file.size > MAX_PHOTO) throw new CannotClean();
    const { content, contentType } = await cleanImage(await bytesOf(file));
    return { content: new Blob([content as Uint8Array<ArrayBuffer>]), contentType };
  } catch (error) {
    if (!(error instanceof CannotClean)) throw error;
    return { content: await toJpeg(file, name), contentType: "image/jpeg" };
  }
}

/** A video or a recording, read from its `Blob` and written to another one in pieces. */
async function cleanClip(file: Blob, kind: "video" | "audio") {
  const writer = new BlobWriter();
  const written = new WritableStream<StreamTargetChunk>({
    write: ({ data, position }) => writer.write(data, position),
  });
  const contentType = await cleanMedia(new BlobSource(file), written, kind);
  return { content: writer.blob(), contentType };
}

export async function prepareFile(file: OutgoingFile): Promise<PreparedFile> {
  const { kind, name, width, height, waveform } = file;
  switch (kind) {
    case "image": {
      const photo = await cleanPhoto(file);
      // A GIF moves in its bubble, so the bubble shows the file itself.
      const preview = photo.contentType === "image/gif" ? undefined : await imagePreview(file.file);
      return { kind, ...photo, width, height, preview };
    }
    case "video": {
      const [clip, preview] = await Promise.all([
        cleanClip(file.file, kind),
        videoPreview(file.previewUrl),
      ]);
      return { kind, ...clip, width, height, preview, duration: file.durationSeconds };
    }
    case "audio":
      return {
        kind,
        ...(await cleanClip(file.file, kind)),
        duration: file.durationSeconds,
        waveform,
      };
    default:
      // A file goes as it is, like in every talk: whoever sends one means these very bytes.
      return { kind, content: file.file, contentType: file.file.type, name };
  }
}
