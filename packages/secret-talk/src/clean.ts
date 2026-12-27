/**
 * What a file says about its owner goes before it is encrypted: where a photo was taken, on what
 * phone, by whom. In an ordinary talk the server drops it when it processes the file; here only the
 * device can. The picture and the sound themselves are copied as they are, not encoded again.
 */
import {
  AdtsOutputFormat,
  ALL_FORMATS,
  BufferSource,
  BufferTarget,
  Conversion,
  FlacOutputFormat,
  Input,
  type InputFormat,
  Mp3OutputFormat,
  Mp4OutputFormat,
  OggOutputFormat,
  Output,
  type OutputFormat,
  WavOutputFormat,
  WebMOutputFormat,
} from "mediabunny";
import remove from "picscrub";
import { Refusal } from "./refusal";

/** The file is of a kind this device cannot take apart, so it cannot say what is in it. */
export class CannotClean extends Refusal {
  constructor(options?: { cause?: unknown }) {
    super("SECRET_FILE_UNSUPPORTED", "the file's details cannot be removed", options);
  }
}

export interface Cleaned {
  content: Uint8Array;
  contentType: string;
}

/**
 * A photo without its metadata; what it takes to look right, how it is turned and its colours,
 * stays. Rejects with `CannotClean` when it is not a whole picture of a format browsers show.
 */
export async function cleanImage(content: Uint8Array): Promise<Cleaned> {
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
      return new Mp4OutputFormat({ fastStart: "in-memory" });
  }
}

/**
 * A video or a recording in a container of its own, with its pictures and sound: no title, no place,
 * no track of positions. What a track is called ("Core Media Video") stays, Mediabunny copies it. Rejects with `CannotClean` when they cannot be copied.
 */
export async function cleanMedia(content: Uint8Array, kind: "video" | "audio"): Promise<Cleaned> {
  const input = new Input({ source: new BufferSource(content), formats: ALL_FORMATS });
  try {
    const format = containerFor(await input.getFormat());
    const target = new BufferTarget();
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
    if (!target.buffer) throw new Error("nothing was written");
    const contentType = format.mimeType.replace(/^\w+/, kind);
    return { content: new Uint8Array(target.buffer), contentType };
  } catch (cause) {
    throw new CannotClean({ cause });
  } finally {
    input.dispose();
  }
}
