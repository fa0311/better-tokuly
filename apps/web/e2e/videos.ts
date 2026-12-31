import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { APIRequestContext } from "@playwright/test";
import { type Account, expect, rpc } from "./support";

// Test videos and what is made of them (videos, shorts): video, shorts, comments and the screenshot world.

const CHANNELS = "tokuly.video.v1.ChannelService";
const VIDEOS = "tokuly.video.v1.VideoService";
const SHORTS = "tokuly.shorts.v1.ShortService";
const MEDIA = "tokuly.media.v1.MediaService";

export interface MadeVideo {
  width: number;
  height: number;
  seconds: number;
  /** Pictures a second. */
  rate?: number;
}

/**
 * Makes a test video file (a moving test pattern with a tone) with ffmpeg and returns its path. The
 * file goes with the test's process, if the caller has not removed it.
 */
export function makeTestVideo(
  name: string,
  { width, height, seconds, rate = 15 }: MadeVideo,
): string {
  const file = path.join(os.tmpdir(), `tokuly-e2e-${name}-${process.pid}.mp4`);
  process.once("exit", () => fs.rmSync(file, { force: true }));
  execFileSync("ffmpeg", [
    ...["-y", "-loglevel", "error"],
    ...["-f", "lavfi", "-i", `testsrc2=size=${width}x${height}:rate=${rate}:duration=${seconds}`],
    ...["-f", "lavfi", "-i", `sine=frequency=440:duration=${seconds}`],
    ...["-c:v", "libx264", "-preset", "ultrafast", "-crf", "36", "-pix_fmt", "yuv420p"],
    ...["-c:a", "aac", "-b:a", "48k", "-shortest", file],
  ]);
  return file;
}

/** Uploads a video file as `owner` for `purpose`; returns the asset's ID (processing goes on). */
export async function uploadVideoFile(
  request: APIRequestContext,
  owner: Account,
  file: string,
  purpose:
    | "ASSET_PURPOSE_VIDEO"
    | "ASSET_PURPOSE_SHORT"
    | "ASSET_PURPOSE_VLOG"
    | "ASSET_PURPOSE_NOTE_VIDEO"
    | "ASSET_PURPOSE_STORY"
    | "ASSET_PURPOSE_CHAT_VIDEO",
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
      contentType: "video/mp4",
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
