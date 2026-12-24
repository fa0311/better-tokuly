import type Hls from "hls.js";
import { type RefObject, useEffect, useRef, useState } from "react";
import { createHls, loadHls, playsHlsItself, useVideoSource } from "#/lib/hls";
import { type QualityLevel, qualityLevels } from "./levels";
import { scriptUrl } from "./media-url";

/** Everything the controls show about the media element. */
export interface MediaState {
  /** The length and size are known. */
  ready: boolean;
  paused: boolean;
  /** Playback has begun at least once. */
  started: boolean;
  ended: boolean;
  /** Stalled waiting for data. */
  waiting: boolean;
  time: number;
  duration: number;
  /** How far the data in memory reaches from the current position. */
  bufferedEnd: number;
  volume: number;
  muted: boolean;
  rate: number;
  /** The stream cannot be played (after recovery was tried). */
  failed: boolean;
  /** After a failure: the addresses are being read again, or the stream is loading from them. */
  retrying: boolean;
  levels: QualityLevel[];
  /** The chosen level; -1 lets the player adapt to the connection. */
  level: number;
  /** The level actually playing (while adapting). */
  playingLevel: number;
}

export interface MediaSource {
  hlsUrl: string;
  mp4Url: string;
  durationSeconds: number;
}

/**
 * Reads again where the upload is: its addresses change when fewer people may see it. Answers
 * `undefined` when there is nothing to play for this viewer any more, which the page then says in the
 * player's place; rejects when it could not be read.
 */
export type ReadAgain = () => Promise<Pick<MediaSource, "hlsUrl" | "mp4Url"> | undefined>;

export interface MediaControls {
  play(): Promise<void>;
  pause(): void;
  toggle(): void;
  seek(seconds: number): void;
  seekBy(seconds: number): void;
  setVolume(volume: number): void;
  setMuted(muted: boolean): void;
  setRate(rate: number): void;
  setLevel(level: number): void;
  /** Goes on after a failure, from the address the upload has now. */
  retry(): void;
}

const VOLUME_KEY = "tokuly.player.volume";
const MUTED_KEY = "tokuly.player.muted";

function stored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode: the setting lasts for this page.
  }
}

/**
 * How much stays to be played when somebody goes to the end. The browser only finishes a jump once
 * a few pictures and a fifth of a second of sound follow the place, or the stream is marked
 * complete, and hls.js marks it once the jump is finished: closer to the end than that, both wait
 * for ever and the video never ends.
 */
const LEFT_AT_THE_END_SECONDS = 0.5;

function lastPlace(length: number): number {
  return Math.max(0, length - LEFT_AT_THE_END_SECONDS);
}

function bufferedEnd(video: HTMLVideoElement): number {
  const { buffered, currentTime } = video;
  for (let index = 0; index < buffered.length; index++) {
    if (buffered.start(index) <= currentTime + 0.25 && buffered.end(index) >= currentTime)
      return buffered.end(index);
  }
  return currentTime;
}

/**
 * Plays a processed upload in a `<video>`: adaptive HLS through hls.js
 * (loaded on demand), natively where the browser speaks HLS itself, and the
 * progressive MP4 as the last resort. Mirrors the element's state for the
 * controls and remembers volume and mute between visits.
 */
export function useMediaEngine(
  video: RefObject<HTMLVideoElement | null>,
  source: MediaSource,
  readAgain: ReadAgain,
  options: { startAt: number; autoPlay: boolean },
): [MediaState, MediaControls] {
  const hls = useRef<Hls | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<MediaState>(() => ({
    ready: false,
    paused: true,
    started: false,
    ended: false,
    waiting: false,
    time: options.startAt,
    duration: source.durationSeconds,
    bufferedEnd: 0,
    volume: Math.min(1, Math.max(0, Number(stored(VOLUME_KEY) ?? "1") || 0)),
    muted: stored(MUTED_KEY) === "1",
    rate: 1,
    failed: false,
    retrying: false,
    levels: [],
    level: -1,
    playingLevel: -1,
  }));
  // Read when the stream is attached; later changes of these props do not restart it.
  const initial = useRef(options);
  const startVolume = useRef({ volume: state.volume, muted: state.muted });

  const { durationSeconds } = source;
  const stream = useVideoSource(source);
  // `attempt` restarts loading after a failure.
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const hlsUrl = stream?.hlsUrl;
    let disposed = false;
    const patch = (next: Partial<MediaState>) =>
      !disposed && setState((current) => ({ ...current, ...next }));
    const { startAt, autoPlay } = initial.current;
    element.volume = startVolume.current.volume;
    element.muted = startVolume.current.muted;

    const begin = () => {
      if (autoPlay) void element.play().catch(() => {});
    };
    const listeners: [keyof HTMLMediaElementEventMap, () => void][] = [
      [
        "loadedmetadata",
        () =>
          patch({
            ready: true,
            failed: false,
            retrying: false,
            duration:
              Number.isFinite(element.duration) && element.duration > 0
                ? element.duration
                : durationSeconds,
          }),
      ],
      [
        "durationchange",
        () =>
          Number.isFinite(element.duration) &&
          element.duration > 0 &&
          patch({ duration: element.duration }),
      ],
      ["play", () => patch({ paused: false, started: true, ended: false })],
      ["pause", () => patch({ paused: true })],
      ["playing", () => patch({ waiting: false, paused: false })],
      ["waiting", () => patch({ waiting: true })],
      ["canplay", () => patch({ waiting: false })],
      [
        "seeking",
        () => {
          // Every jump comes by here, also the seek bar's, which sets the element's time itself.
          const last = lastPlace(element.duration);
          // The element rounds its time: what it was just set to may read a little later.
          if (element.currentTime > last + 0.01) element.currentTime = last;
          patch({ time: element.currentTime, ended: false });
        },
      ],
      ["seeked", () => patch({ time: element.currentTime, waiting: false })],
      ["timeupdate", () => patch({ time: element.currentTime, bufferedEnd: bufferedEnd(element) })],
      ["progress", () => patch({ bufferedEnd: bufferedEnd(element) })],
      ["ended", () => patch({ ended: true, paused: true })],
      ["ratechange", () => patch({ rate: element.playbackRate })],
      ["volumechange", () => patch({ volume: element.volume, muted: element.muted })],
    ];
    for (const [name, listener] of listeners) element.addEventListener(name, listener);

    const fail = () => patch({ failed: true, retrying: false });
    const playMp4 = () => {
      const mp4Url = stream?.mp4Url();
      if (!mp4Url) return fail();
      element.src = mp4Url;
      if (startAt > 0) element.currentTime = startAt;
      begin();
    };
    let resumeLoading = () => {};

    if (!hlsUrl) {
      element.addEventListener("error", fail);
      playMp4();
    } else if (playsHlsItself(element)) {
      // Browsers without Media Source Extensions (iPhones) play HLS themselves.
      element.addEventListener("error", fail);
      element.src = hlsUrl;
      if (startAt > 0)
        element.addEventListener("loadedmetadata", () => (element.currentTime = startAt), {
          once: true,
        });
      begin();
    } else {
      const playMp4Instead = () => {
        if (disposed) return;
        element.addEventListener("error", fail);
        playMp4();
      };
      loadHls().then(({ default: HlsPlayer }) => {
        if (disposed) return;
        if (!HlsPlayer.isSupported()) return playMp4Instead();
        const player = createHls(HlsPlayer, {
          startPosition: startAt > 0 ? startAt : -1,
          maxBufferLength: 30,
        });
        hls.current = player;
        let mediaRecoveries = 0;
        // Back online after a dropped connection: pick the stream up again (unless the player is gone by then).
        resumeLoading = () => hls.current === player && player.startLoad();
        player.on(HlsPlayer.Events.MANIFEST_PARSED, () => {
          patch({ levels: qualityLevels(player.levels, -1) });
          begin();
        });
        player.on(HlsPlayer.Events.LEVEL_SWITCHED, (_event, data) =>
          patch({ playingLevel: data.level, levels: qualityLevels(player.levels, data.level) }),
        );
        player.on(HlsPlayer.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          // One more try for what usually passes: a dropped connection, a decoder hiccup.
          if (data.type === HlsPlayer.ErrorTypes.MEDIA_ERROR && mediaRecoveries < 2) {
            mediaRecoveries += 1;
            player.recoverMediaError();
          } else if (
            data.type === HlsPlayer.ErrorTypes.NETWORK_ERROR &&
            navigator.onLine === false
          ) {
            window.removeEventListener("online", resumeLoading);
            window.addEventListener("online", resumeLoading, { once: true });
          } else {
            player.destroy();
            hls.current = null;
            fail();
          }
        });
        player.loadSource(scriptUrl(hlsUrl));
        player.attachMedia(element);
      }, playMp4Instead);
    }

    return () => {
      disposed = true;
      for (const [name, listener] of listeners) element.removeEventListener(name, listener);
      element.removeEventListener("error", fail);
      window.removeEventListener("online", resumeLoading);
      hls.current?.destroy();
      hls.current = null;
      element.removeAttribute("src");
      element.load();
    };
  }, [video, stream, durationSeconds, attempt]);

  const element = () => video.current;
  const controls: MediaControls = {
    play: async () => {
      await element()?.play();
    },
    pause: () => element()?.pause(),
    toggle: () => {
      const media = element();
      if (!media) return;
      if (media.paused || media.ended) void media.play().catch(() => {});
      else media.pause();
    },
    seek: (seconds) => {
      const media = element();
      if (!media) return;
      const length =
        Number.isFinite(media.duration) && media.duration > 0 ? media.duration : state.duration;
      media.currentTime = Math.min(Math.max(0, seconds), lastPlace(length));
    },
    seekBy: (seconds) => {
      const media = element();
      if (media) controls.seek(media.currentTime + seconds);
    },
    setVolume: (volume) => {
      const media = element();
      if (!media) return;
      const next = Math.min(1, Math.max(0, volume));
      media.volume = next;
      media.muted = next === 0;
      store(VOLUME_KEY, String(next));
      store(MUTED_KEY, next === 0 ? "1" : "0");
    },
    setMuted: (muted) => {
      const media = element();
      if (!media) return;
      media.muted = muted;
      // Unmuting at zero volume would still be silent.
      if (!muted && media.volume === 0) media.volume = 0.5;
      store(MUTED_KEY, muted ? "1" : "0");
    },
    setRate: (rate) => {
      const media = element();
      if (media) media.playbackRate = rate;
    },
    setLevel: (level) => {
      if (!hls.current) return;
      hls.current.currentLevel = level;
      setState((current) => ({ ...current, level }));
    },
    retry: () => {
      // Pick up where it broke off.
      initial.current = { startAt: element()?.currentTime || state.time, autoPlay: true };
      setState((current) => ({ ...current, retrying: true }));
      readAgain().then(
        (now) => {
          // Another address comes with the next `source` and starts the stream by itself.
          if (now?.hlsUrl === source.hlsUrl && (now.hlsUrl || now.mp4Url === source.mp4Url))
            setAttempt((count) => count + 1);
        },
        () => setState((current) => ({ ...current, retrying: false })),
      );
    },
  };
  return [state, controls];
}
