import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { APIRequestContext, Browser } from "@playwright/test";
import { type Account, expect, rpc } from "./support";

// Test videos and what is made of them (videos, shorts): video, shorts, comments and the screenshot world.

const CHANNELS = "tokuly.video.v1.ChannelService";
const VIDEOS = "tokuly.video.v1.VideoService";
const SHORTS = "tokuly.shorts.v1.ShortService";
const MEDIA = "tokuly.media.v1.MediaService";

/**
 * Records a moving test picture with a tone in the browser, in real time: the
 * way to a test video on machines without ffmpeg.
 */
async function recordVideo(
  browser: Browser,
  { width, height, seconds }: { width: number; height: number; seconds: number },
): Promise<Buffer> {
  const page = await browser.newPage();
  try {
    const base64 = await page.evaluate(
      async ({ width, height, length }) => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d") as CanvasRenderingContext2D;
        const started = performance.now();
        const paint = () => {
          const elapsed = (performance.now() - started) / 1000;
          context.fillStyle = `hsl(${(elapsed * 40) % 360} 80% 50%)`;
          context.fillRect(0, 0, width, height);
          context.fillStyle = "#fff";
          context.fillRect(((elapsed * 60) % (width + 40)) - 40, height / 3, 40, 60);
          context.font = "24px sans-serif";
          context.fillText(elapsed.toFixed(1), 10, 30);
        };
        paint();
        const timer = setInterval(paint, 1000 / 15);
        const stream = canvas.captureStream(15);
        const audio = new AudioContext();
        await audio.resume().catch(() => {});
        const tone = audio.createOscillator();
        const quiet = audio.createGain();
        quiet.gain.value = 0.05;
        const output = audio.createMediaStreamDestination();
        tone.connect(quiet).connect(output);
        tone.start();
        for (const track of output.stream.getAudioTracks()) stream.addTrack(track);
        const recorder = new MediaRecorder(stream, {
          mimeType: "video/webm;codecs=vp8,opus",
          videoBitsPerSecond: 150_000,
          audioBitsPerSecond: 32_000,
        });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (event) => chunks.push(event.data);
        const stopped = new Promise((resolve) => {
          recorder.onstop = resolve;
        });
        recorder.start();
        await new Promise((resolve) => setTimeout(resolve, length * 1000));
        recorder.stop();
        await stopped;
        clearInterval(timer);
        const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
        let binary = "";
        for (let offset = 0; offset < bytes.length; offset += 0x8000)
          binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
        return btoa(binary);
      },
      { width, height, length: seconds },
    );
    return Buffer.from(base64, "base64");
  } finally {
    await page.close();
  }
}

/**
 * Makes a test video file (a moving test pattern with a tone) and returns its path: from ffmpeg
 * where that is installed, otherwise recorded by the browser (which takes as long as the video
 * is). The caller removes the file.
 */
export async function makeTestVideo(
  browser: Browser,
  name: string,
  { width, height, seconds }: { width: number; height: number; seconds: number },
): Promise<string> {
  const base = path.join(os.tmpdir(), `tokuly-e2e-${name}-${process.pid}`);
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        `testsrc2=size=${width}x${height}:rate=15:duration=${seconds}`,
        "-f",
        "lavfi",
        "-i",
        `sine=frequency=440:duration=${seconds}`,
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-crf",
        "36",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "48k",
        "-shortest",
        `${base}.mp4`,
      ],
      { stdio: "ignore" },
    );
    return `${base}.mp4`;
  } catch {
    fs.writeFileSync(`${base}.webm`, await recordVideo(browser, { width, height, seconds }));
    return `${base}.webm`;
  }
}

/** Uploads a video file as `owner` for `purpose`; returns the asset's ID (processing goes on). */
export async function uploadVideoFile(
  request: APIRequestContext,
  owner: Account,
  file: string,
  purpose: "ASSET_PURPOSE_VIDEO" | "ASSET_PURPOSE_SHORT" | "ASSET_PURPOSE_VLOG",
): Promise<string> {
  const bytes = fs.readFileSync(file);
  const upload = await rpc<{
    uploadId: string;
    putUrl: string;
    putHeaders?: Record<string, string>;
  }>(
    request,
    `${MEDIA}/CreateUpload`,
    {
      purpose,
      fileName: path.basename(file),
      contentType: file.endsWith(".webm") ? "video/webm" : "video/mp4",
      sizeBytes: String(bytes.length),
    },
    owner,
  );
  const put = await request.put(upload.putUrl, { data: bytes, headers: upload.putHeaders ?? {} });
  expect(put.ok(), "upload of the test video").toBeTruthy();
  const { asset } = await rpc<{ asset: { id: string } }>(
    request,
    `${MEDIA}/CompleteUpload`,
    { uploadId: upload.uploadId },
    owner,
  );
  return asset.id;
}

export interface VideoChannel {
  id: string;
  handle: string;
  name: string;
}

const suffix = () =>
  `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;

/** A video channel of `owner`; its handle starts with `prefix`. */
export async function makeVideoChannel(
  request: APIRequestContext,
  owner: Account,
  name: string,
  prefix = "ch",
): Promise<VideoChannel> {
  const response = await rpc<{ channel: { summary: VideoChannel } }>(
    request,
    `${CHANNELS}/CreateChannel`,
    { handle: `${prefix}_${suffix()}`, name },
    owner,
  );
  return response.channel.summary;
}

export interface Video {
  id: string;
  shortId: string;
  title: string;
}

/** Uploads `file` as a video of `owner`, waits until it is processed, and (unless told not to) publishes it for everyone. */
export async function makeVideo(
  request: APIRequestContext,
  owner: Account,
  file: string,
  title: string,
  options: { publish?: boolean; processed?: boolean; fields?: Record<string, unknown> } = {},
): Promise<Video> {
  const assetId = await uploadVideoFile(request, owner, file, "ASSET_PURPOSE_VIDEO");
  const created = await rpc<{ video: { summary: Video } }>(
    request,
    `${VIDEOS}/CreateVideo`,
    { assetId, title, visibility: "VISIBILITY_PUBLIC", ...options.fields },
    owner,
  );
  const video = created.video.summary;
  if (options.processed === false) {
    // Published while it is processed: it goes live once processing is done.
    if (options.publish !== false)
      await rpc(request, `${VIDEOS}/PublishVideo`, { videoId: video.id }, owner);
    return video;
  }
  await expect(async () => {
    const current = await rpc<{ video: { summary: { processing: string } } }>(
      request,
      `${VIDEOS}/GetVideo`,
      { videoId: video.id },
      owner,
    );
    expect(current.video.summary.processing).toBe("PROCESSING_STATE_READY");
  }).toPass({ timeout: 90_000 });
  if (options.publish !== false)
    await rpc(request, `${VIDEOS}/PublishVideo`, { videoId: video.id }, owner);
  return video;
}

export interface Short {
  id: string;
  shortId: string;
  status: string;
  sound?: { id: string };
}

/** Uploads `file` as a short of `owner` (public unless told otherwise) and waits until it is live. */
export async function makeShort(
  request: APIRequestContext,
  owner: Account,
  file: string,
  caption: string,
  fields: Record<string, unknown> = {},
): Promise<Short> {
  const assetId = await uploadVideoFile(request, owner, file, "ASSET_PURPOSE_SHORT");
  const created = await rpc<{ short: Short }>(
    request,
    `${SHORTS}/CreateShort`,
    { assetId, caption, visibility: "VISIBILITY_PUBLIC", ...fields },
    owner,
  );
  let short = created.short;
  await expect(async () => {
    short = (
      await rpc<{ short: Short }>(request, `${SHORTS}/GetShort`, { shortId: short.id }, owner)
    ).short;
    expect(short.status).toBe("SHORT_STATUS_PUBLISHED");
  }).toPass({ timeout: 90_000 });
  return short;
}
