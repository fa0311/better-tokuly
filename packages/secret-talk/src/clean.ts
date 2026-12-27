/**
 * What a file says about its owner goes before it is encrypted: where a photo was taken, on what
 * phone, by whom. In an ordinary talk the server drops it when it processes the file; here only the
 * device can. The picture and the sound themselves are copied as they are, not encoded again.
 */
import {
  AdtsOutputFormat,
  ALL_FORMATS,
  Conversion,
  FlacOutputFormat,
  Input,
  type InputFormat,
  Mp3OutputFormat,
  Mp4OutputFormat,
  OggOutputFormat,
  Output,
  type OutputFormat,
  type Source,
  StreamTarget,
  type StreamTargetChunk,
  WavOutputFormat,
  WebMOutputFormat,
} from "mediabunny";
import remove from "picscrub";
import { Refusal } from "./refusal";

export { BlobSource, CustomSource, type StreamTargetChunk } from "mediabunny";

/** The file is of a kind this device cannot take apart, so it cannot say what is in it. */
export class CannotClean extends Refusal {
  constructor(options?: { cause?: unknown }) {
    super("SECRET_FILE_UNSUPPORTED", "the file's details cannot be removed", options);
  }
}

/**
 * The most bytes of a photo that is taken apart, which happens in memory: an app on Android has as
 * little as 192 MB of it, for several copies. No camera takes a larger one.
 */
export const MAX_PHOTO = 32 * 1024 * 1024;

/**
 * A photo without its metadata; what it takes to look right, how it is turned and its colours,
 * stays. Rejects with `CannotClean` when it is not a whole picture of a format browsers show.
 */
export async function cleanImage(
  content: Uint8Array,
): Promise<{ content: Uint8Array; contentType: string }> {
  try {
    const { data, format } = await remove(content, {
      preserveOrientation: true,
      preserveColorProfile: true,
    });
    if (!["jpeg", "png", "webp", "gif"].includes(format)) throw new Error(format);
    return { content: data, contentType: `image/${format}` };
  } catch (cause) {
    throw new CannotClean({ cause });
  }
}

/** The container a cleaned file gets: its own kind, and MP4 for its relatives (QuickTime) and the rest. */
function containerFor({ mimeType }: InputFormat): OutputFormat {
  switch (mimeType) {
    case "video/webm":
      return new WebMOutputFormat();
    case "audio/mpeg":
      return new Mp3OutputFormat();
    case "audio/wav":
      return new WavOutputFormat();
    case "application/ogg":
      return new OggOutputFormat();
    case "audio/aac":
      return new AdtsOutputFormat();
    case "audio/flac":
      return new FlacOutputFormat();
    default:
      // Its index comes last: in front it would have to wait in memory for all the rest, and nobody
      // plays the file before it is whole.
      return new Mp4OutputFormat({ fastStart: false });
  }
}

/** `written`, which tells `failed` of its own errors: a full disk is not a file that cannot be cleaned. */
function noted<T>(written: WritableStream<T>, failed: (error: unknown) => void): WritableStream<T> {
  const writer = written.getWriter();
  const note = (error: unknown) => {
    failed(error);
    throw error;
  };
  return new WritableStream({
    write: (chunk) => writer.write(chunk).catch(note),
    close: () => writer.close().catch(note),
    abort: (reason) => writer.abort(reason),
  });
}

/** Written at once, in bytes. */
const WRITE_BYTES = 1024 * 1024;

/**
 * Copies a video or a recording from `source` to `written`, in a container of its own, with its
 * pictures and sound: no title, no place, no track of positions. What a track is called ("Core Media
 * Video") stays, Mediabunny copies it. Pieces of it come with their position, and not all in order.
 * Resolves with its content type; rejects with `CannotClean` when they cannot be copied, and with the
 * error of `written` when that takes no more.
 */
export async function cleanMedia(
  source: Source,
  written: WritableStream<StreamTargetChunk>,
  kind: "video" | "audio",
): Promise<string> {
  const input = new Input({ source, formats: ALL_FORMATS });
  let unwritten: { error: unknown } | undefined;
  const output = noted(written, (error) => {
    unwritten ??= { error };
  });
  try {
    const format = containerFor(await input.getFormat());
    const target = new StreamTarget(output, { chunked: true, chunkSize: WRITE_BYTES });
    const conversion = await Conversion.init({
      input,
      output: new Output({ format, target }),
      tags: {},
      // A recording may begin some milliseconds before its zero: moving it, sound and picture
      // together, is what keeps it from being encoded again.
      copy: { mode: "forced", shiftTolerance: Number.POSITIVE_INFINITY },
      // The cover of a song is a video track too.
      video: { discard: kind === "audio" },
      showWarnings: false,
    });
    if (!conversion.isValid) throw new Error("no track can be copied");
    const lost = conversion.discardedTracks.find(
      ({ track, reason }) =>
        reason !== "discarded_by_user" && (track.isVideoTrack() || track.isAudioTrack()),
    );
    if (lost) throw new Error(`a track cannot be copied: ${lost.reason}`);
    await conversion.execute();
    return format.mimeType.replace(/^\w+/, kind);
  } catch (cause) {
    throw unwritten ? unwritten.error : new CannotClean({ cause });
  } finally {
    input.dispose();
  }
}
