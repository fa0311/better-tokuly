import {
  ALL_FORMATS,
  BlobSource,
  BufferSource,
  BufferTarget,
  Conversion,
  EncodedPacketSink,
  Input,
  type InputVideoTrack,
  Mp4OutputFormat,
  Output,
  WebMOutputFormat,
} from "mediabunny";

/** How far after the chosen start a copied video may begin: further, and it is encoded anew. */
const COPY_START_TOLERANCE = 1;

/** How long a video is, in seconds, read from its container (no playback needed). */
export async function videoDuration(file: Blob): Promise<number> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    return await input.computeDuration();
  } finally {
    input.dispose();
  }
}

/**
 * The part of `file` from `start` to `end` seconds, cut in the browser with Mediabunny: the
 * encoded media is copied where key frames allow (no quality lost, in a moment), and the cut
 * never reaches outside the range, so a video trimmed to a surface's limit stays within it.
 */
export async function trimVideo(
  file: File,
  start: number,
  end: number,
  options: { onProgress?(fraction: number): void; signal?: AbortSignal } = {},
): Promise<File> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    return await trimInput(input, file, start, end, options);
  } finally {
    input.dispose();
  }
}

async function trimInput(
  input: Input,
  file: File,
  start: number,
  end: number,
  { onProgress, signal }: { onProgress?(fraction: number): void; signal?: AbortSignal },
): Promise<File> {
  const webm = file.type.includes("webm");
  const output = new Output({
    format: webm ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new BufferTarget(),
  });
  const video = await input.getPrimaryVideoTrack();
  const conversion = await Conversion.init({
    input,
    output,
    trim: { start, end },
    copy: { boundaryPolicy: "shrink", boundaryTolerance: COPY_START_TOLERANCE },
    video: { forceTranscode: video ? !(await copyable(video, start, end)) : false },
    showWarnings: false,
  });
  // A track this browser can neither copy nor encode again is left out, and the rest still counts
  // as a valid file: a video would come out as its sound alone, which no surface takes.
  const lost = conversion.discardedTracks.find(({ track }) => track.isVideoTrack());
  if (!conversion.isValid || lost)
    throw new Error(`this video cannot be trimmed here${lost ? ` (${lost.reason})` : ""}`);
  if (onProgress) conversion.onProgress = (fraction) => onProgress(fraction);
  signal?.throwIfAborted();
  const cancel = () => void conversion.cancel();
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    await conversion.execute();
  } finally {
    signal?.removeEventListener("abort", cancel);
  }
  signal?.throwIfAborted();
  const buffer = output.target.buffer;
  if (!buffer) throw new Error("the trimmed video is empty");
  if (video && !(await hasVideo(buffer))) throw new Error("the trimmed video lost its picture");
  const type = webm ? "video/webm" : "video/mp4";
  const name = file.name.replace(/\.[^.]+$/, "") || "video";
  return new File([buffer], `${name}-trim.${webm ? "webm" : "mp4"}`, { type });
}

/**
 * Whether the video can be copied from `start`: a key frame follows within the tolerance, and
 * before the end. A camera's recording (Chrome's MediaRecorder) can hold a single key frame, at
 * its very start; Mediabunny then copies no frame at all from a later start and still calls the
 * conversion valid, so the cut would come out as its sound alone.
 */
async function copyable(track: InputVideoTrack, start: number, end: number): Promise<boolean> {
  const sink = new EncodedPacketSink(track);
  const options = { verifyKeyPackets: true };
  let key = (await sink.getKeyPacket(start, options)) ?? (await sink.getFirstKeyPacket(options));
  // One that starts before the cut but plays into it is kept from the cut on.
  if (key && key.timestamp + key.duration <= start) key = await sink.getNextKeyPacket(key, options);
  return !!key && key.timestamp - start <= COPY_START_TOLERANCE && key.timestamp < end;
}

/** Whether a cut file still has a picture: a video track with frames in it. */
async function hasVideo(buffer: ArrayBuffer): Promise<boolean> {
  const cut = new Input({ source: new BufferSource(buffer), formats: ALL_FORMATS });
  try {
    const track = await cut.getPrimaryVideoTrack();
    return !!track && (await new EncodedPacketSink(track).getFirstPacket()) !== null;
  } finally {
    cut.dispose();
  }
}
