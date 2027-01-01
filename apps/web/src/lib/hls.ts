import { type Connection, startBandwidth } from "@tokuly/core/media/playback";
import type Hls from "hls.js";
import type { HlsConfig } from "hls.js";
import { useEffect, useMemo, useRef } from "react";
import { loadModule, loadNow } from "./load-module";

/**
 * hls.js, loaded the first time a stream plays where the browser has no HLS
 * of its own: it is large. Rejects when its code does not arrive (`loadNow`):
 * the player falls back to the MP4 or shows that it failed.
 */
export function loadHls(): Promise<typeof import("hls.js")> {
  return loadNow(() => import("hls.js"));
}

/**
 * Whether the browser must play HLS itself: it can, and has no Media Source
 * Extensions (older iPhones). With them hls.js plays, which starts in the
 * quality that suits (`createHls`).
 */
export function playsHlsItself(element: HTMLVideoElement): boolean {
  return (
    Boolean(element.canPlayType("application/vnd.apple.mpegurl")) &&
    !("MediaSource" in window || "ManagedMediaSource" in window)
  );
}

const MEASURED_KEY = "tokuly.player.bandwidth";
/** A measurement older than this is of another place or another day. */
const MEASURED_FOR_MS = 24 * 3_600_000;

function measuredBps(): number | undefined {
  try {
    const [bps, at] = (window.localStorage.getItem(MEASURED_KEY) ?? "").split("@").map(Number);
    return bps && at && Date.now() - at < MEASURED_FOR_MS ? bps : undefined;
  } catch {
    return undefined;
  }
}

function rememberBps(bps: number): void {
  if (!(Number.isFinite(bps) && bps > 0)) return;
  try {
    window.localStorage.setItem(MEASURED_KEY, `${Math.round(bps)}@${Date.now()}`);
  } catch {
    // Private mode: the next video starts from what the browser says.
  }
}

/** What this browser knows about its connection. */
function connection(): Connection {
  const info = (
    navigator as { connection?: { type?: string; downlink?: number; saveData?: boolean } }
  ).connection;
  return {
    cellular: info?.type === "cellular",
    saving: info?.saveData,
    downlinkMbps: info?.downlink,
    measuredBps: measuredBps(),
  };
}

/**
 * Whether this browser is on a connection to be careful with: a phone's, or
 * one whose owner asked to save data.
 */
export function onWeakConnection(): boolean {
  const { cellular, saving } = connection();
  return Boolean(cellular || saving);
}

/**
 * An hls.js player for an upload or a stream on air. Its first segment is of the best rung that
 * fits the element (in device pixels) and the connection, instead of the
 * lowest as a test or whichever the playlist names first; what it measures is
 * remembered for the next video.
 */
export function createHls(HlsPlayer: typeof Hls, config: Partial<HlsConfig> = {}): Hls {
  const player = new HlsPlayer({
    capLevelToPlayerSize: true,
    startLevel: -1,
    testBandwidth: false,
    abrEwmaDefaultEstimate: startBandwidth(connection()),
    ...config,
  });
  // Before the first picture is loaded the estimate is the assumption above, not a measurement;
  // remembering that would lower it a step with every video.
  player.on(HlsPlayer.Events.FRAG_BUFFERED, (_event, { frag }) => {
    if (frag.type === "main") rememberBps(player.bandwidthEstimate);
  });
  // hls.js calls it too, when the browser closed the media source under it.
  const recover = player.recoverMediaError.bind(player);
  player.recoverMediaError = () => {
    if (player.media) giveSource(player.media, recover);
    else recover();
  };
  return player;
}

/** Where a video plays from. The file is asked for when it is needed. */
export interface VideoSource {
  hlsUrl: string;
  mp4Url(): string;
}

/**
 * The source of a video for an effect that starts a player: the same one for
 * as long as the same stream plays. A short video gets its MP4 while people
 * watch it, which must not start it over. `undefined` without an address.
 */
export function useVideoSource(
  video: { hlsUrl: string; mp4Url: string } | undefined,
): VideoSource | undefined {
  const hlsUrl = video?.hlsUrl ?? "";
  const mp4Url = video?.mp4Url ?? "";
  const latest = useRef(mp4Url);
  useEffect(() => {
    latest.current = mp4Url;
  }, [mp4Url]);
  const file = hlsUrl ? "" : mp4Url;
  return useMemo(
    () => (hlsUrl || file ? { hlsUrl, mp4Url: () => (hlsUrl ? latest.current : file) } : undefined),
    [hlsUrl, file],
  );
}

/**
 * Gives the element what it plays with `set`. By the HTML standard a source set ends a `play()` asked for
 * before it, and leaves the element paused: one that was to play is asked again.
 */
function giveSource(element: HTMLMediaElement, set: () => void): void {
  const toPlay = !element.paused;
  set();
  if (toPlay && element.paused) void element.play().catch(() => {});
}

/**
 * Attaches an upload to a plain `<video>`: HLS, so that the quality follows
 * the connection, and the MP4 (which has only the best one) where that cannot
 * be played, from where the stream broke off. `onFail` hears when neither can; with no MP4 and nobody to tell,
 * the player's code is asked for again once the device is back online. Returns
 * what detaches it.
 */
export function attachVideo(
  element: HTMLVideoElement,
  { hlsUrl, mp4Url }: VideoSource,
  { config, onFail }: { config?: Partial<HlsConfig>; onFail?(): void } = {},
): () => void {
  let player: Hls | undefined;
  let stopped = false;
  let stopLoading = () => {};
  const fail = () => !stopped && onFail?.();
  const playFile = (url: string) => {
    if (stopped) return;
    if (!url) return fail();
    element.addEventListener("error", fail);
    giveSource(element, () => {
      element.src = url;
    });
  };
  const playStream = ({ default: HlsPlayer }: Awaited<ReturnType<typeof loadHls>>) => {
    if (stopped) return;
    if (!HlsPlayer.isSupported()) return playFile(mp4Url());
    const created = createHls(HlsPlayer, config);
    player = created;
    created.on(HlsPlayer.Events.ERROR, (_event, data) => {
      if (!data.fatal) return;
      // Read before the player lets go of the element, which starts it over, paused.
      const { currentTime, paused, playbackRate } = element;
      created.destroy();
      player = undefined;
      const url = mp4Url();
      playFile(url);
      if (stopped || !url) return;
      if (currentTime > 0) element.currentTime = currentTime;
      element.playbackRate = playbackRate;
      if (!paused) void element.play().catch(() => {});
    });
    created.loadSource(hlsUrl);
    giveSource(element, () => created.attachMedia(element));
  };
  if (!hlsUrl) playFile(mp4Url());
  else if (playsHlsItself(element)) playFile(hlsUrl);
  else if (mp4Url() || onFail) loadHls().then(playStream, () => playFile(mp4Url()));
  else stopLoading = loadModule(loadHls, playStream);
  return () => {
    stopped = true;
    stopLoading();
    element.removeEventListener("error", fail);
    player?.destroy();
  };
}
