import type { media } from "@tokuly/api";
import { StayMeter } from "@tokuly/core/shorts";
import { type RefObject, useEffect, useRef, useState } from "react";
import { create } from "zustand";
import { useAutoplay } from "#/features/settings/preferences";
import { attachVideo, useVideoSource } from "#/lib/hls";

const MUTED_KEY = "tokuly.shorts.muted";

function storedMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The sound of the swipe feed, shared by every short: `muted` is the
 * viewer's choice and is remembered; `blocked` is the browser refusing sound
 * before the first tap on the page, which the next tap lifts.
 */
export const useFeedSound = create<{ muted: boolean; blocked: boolean }>(() => ({
  muted: typeof window === "undefined" ? false : storedMuted(),
  blocked: false,
}));

export function setFeedMuted(muted: boolean): void {
  useFeedSound.setState({ muted, blocked: false });
  try {
    window.localStorage.setItem(MUTED_KEY, muted ? "1" : "0");
  } catch {
    // Private mode: the choice lasts for this page.
  }
}

export interface ShortVideoState {
  /** Paused by the viewer. */
  paused: boolean;
  /** Stalled waiting for data, or not started yet. */
  waiting: boolean;
  /** The stream cannot be played. */
  failed: boolean;
}

export interface ShortVideoControls {
  toggle(): void;
  /** Double speed while held. */
  setFast(fast: boolean): void;
  /** How the stay went, up to now; a new stay starts counting. */
  takeStay(): { watchedMs: number; completions: number };
}

/**
 * Drives the `<video>` of one slide. The element gets its stream as soon as
 * it is mounted (so the next short loads ahead) and gives it back when it
 * goes: the source is detached and the buffers are freed, which matters on
 * phones. It plays only while `active` (at once, unless the account turned
 * autoplay off), looping, and measures the stay.
 */
export function useShortVideo(
  video: RefObject<HTMLVideoElement | null>,
  playback: Pick<media.VideoInfo, "mp4Url" | "hlsUrl"> | undefined,
  active: boolean,
  progress: RefObject<HTMLElement | null>,
): [ShortVideoState, ShortVideoControls] {
  const [state, setState] = useState<ShortVideoState>({
    paused: false,
    waiting: true,
    failed: false,
  });
  const autoplay = useAutoplay();
  const meter = useRef(new StayMeter());
  const wantsPause = useRef(false);
  const muted = useFeedSound((sound) => sound.muted || sound.blocked);
  const source = useVideoSource(playback);

  // The stream: attached on mount, released on unmount.
  useEffect(() => {
    const element = video.current;
    if (!element || !source) return;
    const detach = attachVideo(element, source, {
      config: { maxBufferLength: 10 },
      onFail: () => setState((current) => ({ ...current, failed: true })),
    });
    return () => {
      detach();
      element.pause();
      element.removeAttribute("src");
      element.load();
    };
  }, [video, source]);

  // Sound follows the feed's setting.
  useEffect(() => {
    if (video.current) video.current.muted = muted;
  }, [video, muted]);

  // Playback: only the short on screen plays; it starts over each time it comes back.
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    // Read on every event: `takeStay` swaps the meter for a new one.
    const stay = {
      play: (at: number) => meter.current.play(at),
      pause: (at: number) => meter.current.pause(at),
      complete: (at: number) => meter.current.complete(at),
    };
    const now = () => performance.now();
    const patch = (next: Partial<ShortVideoState>) =>
      setState((current) => ({ ...current, ...next }));

    const start = () => {
      if (wantsPause.current) return;
      void element.play().catch((error: unknown) => {
        // Sound before the first tap is refused: play silently and offer the sound.
        if (!(error instanceof DOMException) || error.name !== "NotAllowedError" || element.muted)
          return;
        useFeedSound.setState({ blocked: true });
        element.muted = true;
        void element.play().catch(() => {});
      });
    };
    const listeners: [keyof HTMLMediaElementEventMap, () => unknown][] = [
      [
        "playing",
        () => {
          stay.play(now());
          patch({ waiting: false, paused: false });
        },
      ],
      [
        "waiting",
        () => {
          stay.pause(now());
          patch({ waiting: true });
        },
      ],
      ["pause", () => stay.pause(now())],
      // A source set in the moment `play()` was called ends that call and leaves the video
      // paused, so it is asked again once there is something to play.
      ["canplay", () => element.paused && !document.hidden && start()],
      [
        "ended",
        () => {
          stay.complete(now());
          element.currentTime = 0;
          start();
        },
      ],
      [
        "timeupdate",
        () => {
          // Written straight to the bar: no render per frame.
          const length = element.duration;
          if (progress.current && Number.isFinite(length) && length > 0)
            progress.current.style.transform = `scaleX(${Math.min(1, element.currentTime / length)})`;
        },
      ],
    ];
    if (!active) {
      element.pause();
      return;
    }
    for (const [name, listener] of listeners) element.addEventListener(name, listener);
    // With autoplay off each short waits for a tap, as if it had been paused.
    wantsPause.current = !autoplay;
    patch({ paused: !autoplay });
    element.playbackRate = 1;
    if (element.currentTime > 0) element.currentTime = 0;
    start();
    // A tab in the background does not watch.
    const onVisibility = () => (document.hidden ? element.pause() : start());
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      for (const [name, listener] of listeners) element.removeEventListener(name, listener);
      stay.pause(now());
      element.pause();
    };
  }, [video, active, progress, autoplay]);

  // Reads refs only, so one function serves every render (the report on leaving uses it from an effect).
  const [takeStay] = useState(() => () => {
    const stay = meter.current.read(performance.now());
    meter.current = new StayMeter();
    if (video.current && !video.current.paused) meter.current.play(performance.now());
    return stay;
  });

  const controls: ShortVideoControls = {
    toggle: () => {
      const element = video.current;
      if (!element) return;
      wantsPause.current = !wantsPause.current;
      setState((current) => ({ ...current, paused: wantsPause.current }));
      if (wantsPause.current) element.pause();
      else void element.play().catch(() => {});
    },
    setFast: (fast) => {
      if (video.current) video.current.playbackRate = fast ? 2 : 1;
    },
    takeStay,
  };
  return [state, controls];
}
