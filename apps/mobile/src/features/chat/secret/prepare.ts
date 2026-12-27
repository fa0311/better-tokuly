/**
 * Makes a picked or recorded file ready for a secret talk, on this phone: what it says about its
 * owner is taken out, and a small picture is made of a photo or a video. In an ordinary talk the
 * server does both, but it cannot read these. Loaded when the first file is sent.
 */
import { CannotClean, cleanImage, MAX_PHOTO } from "@tokuly/secret-talk/clean";
import type { PreparedFile } from "@tokuly/secret-talk/client";
import { streamOf } from "@tokuly/secret-talk/files";
import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { createVideoPlayer } from "expo-video";
import { JPEG_QUALITY } from "#/features/media/prepare";
import { RECORDED_BUFFER } from "#/lib/playback";
import type { OutgoingFile } from "../outbox";
import { cleanClip } from "./desk";
import { DiskFile } from "./disk-file";

/** The longest edge of a preview, in pixels: a bubble on a dense screen is not much more. */
const PREVIEW_EDGE = 640;
const PREVIEW_QUALITY = 0.7;
/** A video's picture is taken here, in seconds: the first frame is often black. */
const POSTER_AT = 0.1;
/** A larger photo that must be drawn anew is drawn at this: as when any other one is sent. */
const DRAWN_EDGE = 4096;

/** A file, or a picture in memory. */
type Source = Parameters<typeof ImageManipulator.manipulate>[0];

interface Jpeg {
  content: Uint8Array;
  width: number;
  height: number;
}

/** `source` turned the right way up, within `edge` pixels, as a JPEG that says nothing else. */
async function jpeg(source: Source, edge: number, compress: number): Promise<Jpeg> {
  const image = await ImageManipulator.manipulate(source, {
    maxWidth: edge,
    maxHeight: edge,
  }).renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress });
  const file = new File(saved.uri);
  try {
    return { content: await file.bytes(), width: saved.width, height: saved.height };
  } finally {
    file.delete();
  }
}

const previewOf = (source: Source) => jpeg(source, PREVIEW_EDGE, PREVIEW_QUALITY);

/** A frame near a video's start; none from a video this phone does not play. */
async function posterOf(uri: string): Promise<Jpeg | undefined> {
  const player = createVideoPlayer(uri);
  player.bufferOptions = RECORDED_BUFFER;
  try {
    const [frame] = await player.generateThumbnailsAsync(POSTER_AT, {
      maxWidth: PREVIEW_EDGE,
      maxHeight: PREVIEW_EDGE,
    });
    return frame && (await previewOf(frame));
  } catch {
    return undefined;
  } finally {
    player.release();
  }
}

/** The size it is shown at: the picker's, which may be from before it was turned, else the preview's. */
function sizeOf({ width, height }: OutgoingFile, shown: Jpeg | undefined) {
  if (!shown) return { width, height };
  if (!width || !height) return { width: shown.width, height: shown.height };
  return width > height === shown.width > shown.height || shown.width === shown.height
    ? { width, height }
    : { width: height, height: width };
}

/** A photo as it was picked, or drawn anew where it cannot be taken apart (HEIC). */
async function cleanPhoto(uri: string) {
  const file = new File(uri);
  try {
    if (file.size > MAX_PHOTO) throw new CannotClean();
    return await cleanImage(await file.bytes());
  } catch (error) {
    if (!(error instanceof CannotClean)) throw error;
    const { content } = await jpeg(uri, DRAWN_EDGE, JPEG_QUALITY);
    return { content, contentType: "image/jpeg" };
  }
}

/** A photo's bytes, which are few enough to be in memory. */
const inMemory = (bytes: Uint8Array) => ({ size: bytes.length, stream: () => streamOf(bytes) });

export async function prepareFile(file: OutgoingFile): Promise<PreparedFile> {
  const { kind, uri, name, durationSeconds: duration, waveform } = file;
  switch (kind) {
    case "image": {
      const { content, contentType } = await cleanPhoto(uri);
      const small = await previewOf(uri);
      return {
        kind,
        content: inMemory(content),
        contentType,
        ...sizeOf(file, small),
        // A GIF moves in its bubble, so the bubble shows the file itself.
        preview: contentType === "image/gif" ? undefined : small.content,
      };
    }
    case "video": {
      const poster = await posterOf(uri);
      const clip = await cleanClip(uri, kind);
      return { kind, ...clip, ...sizeOf(file, poster), preview: poster?.content, duration };
    }
    case "audio":
      return {
        kind,
        ...(await cleanClip(uri, kind)),
        duration,
        waveform,
      };
    default:
      // A file goes as it is, like in every talk: whoever sends one means these very bytes.
      return { kind, content: new DiskFile(uri), contentType: file.type, name };
  }
}
