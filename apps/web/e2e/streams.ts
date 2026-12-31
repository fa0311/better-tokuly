import { type ChildProcess, execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import type { APIRequestContext, Page } from "@playwright/test";
import { chromeArgs, fakeDevices } from "./machine-gate";
import { type Account, expect as check, rpc, stopAfterTest } from "./support";

/** Live streams for the tests: made over the API, and put on air from the browser. */

// Going live and the media server take a while on a busy machine.
const expect = check.configure({ timeout: 20_000 });

const STREAMS = "tokuly.live.v1.LiveStreamService";
const CHANNELS = "tokuly.video.v1.ChannelService";

const suffix = () =>
  `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;

// Publishing from the browser uses the camera and the microphone. Chrome's fake devices stand in for
// them (a test pattern, a beep) and no permission prompt appears.
export const FAKE_CAMERA = {
  permissions: ["geolocation", "notifications", "camera", "microphone"],
  launchOptions: {
    args: chromeArgs(
      ...fakeDevices,
      // The media server of a test stack listens on the loopback, which Chrome otherwise reaches from
      // the machine's other addresses only: under WSL's mirrored networking no answer comes back.
      "--allow-loopback-in-peer-connection",
      // The encoder of a graphics card can take ten seconds to give its first picture on a busy machine.
      "--disable-accelerated-video-encode",
    ),
  },
};

export interface Stream {
  id: string;
  shortId: string;
  status: string;
  title?: string;
  scheduledAt?: string;
}

export interface StreamPage {
  summary: Stream;
  /** There while the stream can be watched. */
  playback?: { hlsUrl: string };
  archiveStatus?: string;
  archiveVideoId?: string;
}

export async function createChannel(request: APIRequestContext, owner: Account): Promise<string> {
  const response = await rpc<{ channel: { summary: { id: string } } }>(
    request,
    `${CHANNELS}/CreateChannel`,
    { handle: `live_${suffix()}`, name: `${owner.displayName} ch` },
    owner,
  );
  return response.channel.summary.id;
}

export async function createStream(
  request: APIRequestContext,
  owner: Account,
  fields: Record<string, unknown> = {},
): Promise<Stream> {
  const response = await rpc<{ stream: StreamPage }>(
    request,
    `${STREAMS}/CreateStream`,
    { title: `配信テスト ${suffix()}`, ...fields },
    owner,
  );
  return response.stream.summary;
}

export async function getStream(
  request: APIRequestContext,
  streamId: string,
  as?: Account,
): Promise<StreamPage> {
  return (await rpc<{ stream: StreamPage }>(request, `${STREAMS}/GetStream`, { streamId }, as))
    .stream;
}

/**
 * Goes live from the control room with Chrome's fake camera: one press sends the test pattern over
 * WebRTC (WHIP) and puts the stream on air.
 */
export async function goLiveFromBrowser(
  page: Page,
  request: APIRequestContext,
  owner: Account,
  stream: Stream,
): Promise<void> {
  await page.goto(`/studio/live/${stream.shortId}`);
  await expect(page.getByTestId("publish-preview")).toBeVisible();
  await page.getByRole("button", { name: "配信をはじめる" }).click();
  await expect(page.getByTestId("stage")).toHaveAttribute("data-action", "end", {
    timeout: 45_000,
  });
  await expect(async () => {
    check((await getStream(request, stream.id, owner)).summary.status).toBe("STREAM_STATUS_LIVE");
  }).toPass({ timeout: 45_000 });
  await expect(page.getByTestId("stream-status")).toHaveAttribute("data-status", "live");
}

/** What an encoder makes of its sound: AAC as most do, Opus, which WebRTC can carry, or none. */
export type EncoderSound = "aac" | "opus" | "none";
const SOUND: Record<EncoderSound, string> = {
  aac: "-c:a aac",
  opus: "-c:a libopus -ar 48000",
  none: "-an",
};

/**
 * Sends to the stream as OBS does it, with the key of `who`: a moving test pattern and a tone over RTMP.
 * It ends with the test: one that runs on holds a place among the streams that get lower qualities.
 */
export async function startEncoder(
  request: APIRequestContext,
  who: Account,
  stream: Stream,
  encoded: EncoderSound = "aac",
): Promise<ChildProcess> {
  const { ingest } = await rpc<{ ingest: { rtmpUrl: string } }>(
    request,
    `${STREAMS}/GetIngestInfo`,
    { streamId: stream.id },
    who,
  );
  const picture = ["-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30"];
  const sound = ["-f", "lavfi", "-i", "sine"];
  const codecs = `-c:v libx264 -preset veryfast -tune zerolatency -pix_fmt yuv420p -g 60 ${SOUND[encoded]}`;
  const encoder = spawn(
    "ffmpeg",
    ["-re", ...picture, ...sound, ...codecs.split(" "), "-f", "flv", ingest.rtmpUrl],
    { stdio: "ignore" },
  );
  stopAfterTest(() => encoder.kill("SIGKILL"));
  return encoder;
}

/** Puts the stream on air with an encoder. Returns what stops the encoder. */
export async function goLiveFromEncoder(
  request: APIRequestContext,
  owner: Account,
  stream: Stream,
  encoded?: EncoderSound,
): Promise<() => void> {
  const encoder = await startEncoder(request, owner, stream, encoded);
  await expect(async () => {
    check((await getStream(request, stream.id, owner)).summary.status).toBe("STREAM_STATUS_LIVE");
  }).toPass({ timeout: 45_000 });
  return () => void encoder.kill("SIGKILL");
}

/**
 * Waits until HLS answers a player at once. While a stream has just begun, its playlist waits for the lower
 * qualities, on a busy machine as long as it may (`QUALITIES_WITHIN` in `backend/crates/live/src/hls.rs`).
 */
export async function servedOverHls(
  request: APIRequestContext,
  owner: Account,
  stream: Stream,
): Promise<void> {
  const { playback } = await getStream(request, stream.id, owner);
  await expect(async () => {
    const asked = Date.now();
    expect((await request.get(playback?.hlsUrl ?? "")).ok()).toBe(true);
    expect(Date.now() - asked).toBeLessThan(2_000);
  }).toPass({ timeout: 45_000 });
}

/** Makes the first picture of every broadcast from this page go out `ms` after the connection is up. */
export async function holdPictureBack(page: Page, ms: number): Promise<void> {
  await page.addInitScript((late) => {
    const add = RTCPeerConnection.prototype.addTransceiver;
    RTCPeerConnection.prototype.addTransceiver = function (source, init) {
      const transceiver = add.call(this, source, init);
      if (typeof source === "string" || source.kind !== "video") return transceiver;
      const { sender } = transceiver;
      const held = sender.replaceTrack(null);
      this.addEventListener("connectionstatechange", () => {
        if (this.connectionState === "connected")
          setTimeout(() => void held.then(() => sender.replaceTrack(source)), late);
      });
      return transceiver;
    };
  }, ms);
}

/** Where the picture and the sound of a recording begin and end, in seconds. */
export async function spanOf(url: string): Promise<Record<"video" | "audio", [number, number]>> {
  const entries = ["-show_entries", "packet=codec_type,pts_time", "-of", "json"];
  const { stdout } = await promisify(execFile)("ffprobe", ["-v", "error", ...entries, url], {
    maxBuffer: 64 << 20,
  });
  const { packets } = JSON.parse(stdout) as {
    packets: { codec_type: string; pts_time: string }[];
  };
  const of = (type: string): [number, number] => {
    const times = packets.filter((it) => it.codec_type === type).map((it) => Number(it.pts_time));
    return [Math.min(...times), Math.max(...times)];
  };
  return { video: of("video"), audio: of("audio") };
}

/** Ends the stream from its control room, after the confirmation. */
export async function endStream(page: Page): Promise<void> {
  await page.getByTestId("stage-action").click();
  await page.getByRole("dialog").getByRole("button", { name: "配信を終了する" }).click();
  await expect(page.getByTestId("stream-status")).toHaveAttribute("data-status", "ended");
}
