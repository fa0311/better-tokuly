import { PlaybackReporter, type PlaybackReporterDeps } from "@tokuly/core/video/player";
import { type RefObject, useEffect, useRef } from "react";
import type { PlayerHandle } from "./player";

/** The player events playback reporting listens to; pass them to `<VideoPlayer>`. */
export interface PlaybackEvents {
  onPlay(): void;
  onPause(): void;
  onSeeked(): void;
  onEnded(): void;
  onWaiting(waiting: boolean): void;
}

/** How the reports reach the API: the app sends them as whoever is signed in, an embed as nobody. */
export interface PlaybackCalls<Source>
  extends Pick<PlaybackReporterDeps<Source>, "startPlayback" | "reportPlayback" | "isSessionGone"> {
  /** The last report, as the page goes away: a request that outlives it. */
  reportOnLeave(report: {
    sessionId: string;
    positionSeconds: number;
    playing: boolean;
    ended: boolean;
  }): void;
}

/**
 * Reports playback of a video the way the API asks: a session is opened when
 * playback first starts, then the position is reported at the server's
 * cadence while playing and at once on pause, seek, end, when a stall is over, when the tab is
 * hidden and when the page is left. That is what counts views, feeds watch
 * time and remembers where to resume.
 */
export function usePlaybackReports<Source>({
  videoId,
  player,
  source,
  calls,
  onViewCount,
}: {
  /** The video's ID; nothing is reported while it is undefined. */
  videoId: string | undefined;
  player: RefObject<PlayerHandle | null>;
  source: Source;
  /** The same object for as long as the page is open. */
  calls: PlaybackCalls<Source>;
  onViewCount?(count: bigint): void;
}): PlaybackEvents {
  const reporter = useRef<PlaybackReporter<Source> | null>(null);
  const waiting = useRef(false);
  const viewCount = useRef(onViewCount);
  useEffect(() => {
    viewCount.current = onViewCount;
  });

  // The player is gone by the time the page's last report is sent, so the position is kept here.
  const lastPosition = useRef(0);
  const position = () => {
    if (player.current) lastPosition.current = player.current.currentTime();
    return lastPosition.current;
  };

  // One reporter per viewing. Leaving ends it — also a session that was still being opened.
  // `position` reads live refs; the reporter is rebuilt per video only.
  useEffect(() => {
    if (!videoId) return;
    const current = new PlaybackReporter(videoId, source, {
      startPlayback: calls.startPlayback,
      reportPlayback: calls.reportPlayback,
      isSessionGone: calls.isSessionGone,
      position,
      isPlaying: () =>
        Boolean(
          player.current &&
            !player.current.paused() &&
            !waiting.current &&
            document.visibilityState === "visible",
        ),
      onViewCount: (count) => viewCount.current?.(count),
    });
    reporter.current = current;

    // Leaving the tab or the page: one last report that survives the page going away.
    const leave = () => {
      const sessionId = current.leave();
      if (sessionId)
        calls.reportOnLeave({
          sessionId,
          positionSeconds: position(),
          playing: false,
          ended: false,
        });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") leave();
      else void current.report();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    const tracker = setInterval(position, 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
      clearInterval(tracker);
      // Moving on inside the app: say where the viewer stopped.
      leave();
      current.dispose();
      reporter.current = null;
    };
  }, [videoId, source, calls]);

  return {
    onPlay: () => reporter.current?.play(),
    onPause: () => void reporter.current?.report(),
    onSeeked: () => void reporter.current?.report(),
    onEnded: () => void reporter.current?.report(true),
    onWaiting: (stalled) => {
      const goesOn = waiting.current && !stalled;
      waiting.current = stalled;
      // A report during the stall said "not playing", and the server counts no time from there on.
      if (goesOn) void reporter.current?.report();
    },
  };
}
