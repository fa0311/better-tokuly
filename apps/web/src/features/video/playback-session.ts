import { errorReason, video } from "@tokuly/api";
import { API_PATH, api } from "#/lib/api";
import { playbackClient } from "./api";
import {
  type PlaybackCalls,
  type PlaybackEvents,
  usePlaybackReports,
} from "./player/playback-reports";

const { TrafficSource } = video;

/** An announcement is about the navigation that follows it at once, not about a visit minutes later. */
const ANNOUNCEMENT_MS = 10_000;
let announced: { source: video.TrafficSource; atMs: number } | undefined;

/**
 * Remembers where the viewer is coming from for the watch page they are
 * about to open (a card in the home feed, "up next", a playlist…). Call it
 * when the link is followed.
 */
export function announceTrafficSource(source: video.TrafficSource): void {
  announced = { source, atMs: Date.now() };
}

/** The source of the visit that is starting; without a fresh announcement the page was opened directly. */
export function takeTrafficSource(): video.TrafficSource {
  return announced && Date.now() - announced.atMs < ANNOUNCEMENT_MS
    ? announced.source
    : TrafficSource.DIRECT;
}

/** The reports of the app: sent as whoever is signed in. */
const CALLS: PlaybackCalls<video.TrafficSource> = {
  startPlayback: (request) => playbackClient().startPlayback(request),
  reportPlayback: (request) => playbackClient().reportPlayback(request),
  isSessionGone: (error) => errorReason(error) === "PLAYBACK_SESSION_NOT_FOUND",
  reportOnLeave: (report) => {
    const token = api().session.peekAccessToken();
    void fetch(`${API_PATH}/tokuly.video.v1.PlaybackService/ReportPlayback`, {
      method: "POST",
      keepalive: true,
      credentials: "include",
      headers: {
        "content-type": "application/json",
        "x-tokuly-client": "web",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(report),
    }).catch(() => {});
  },
};

/** Reports a video the app plays (`usePlaybackReports`). */
export function usePlaybackSession(
  viewing: Omit<Parameters<typeof usePlaybackReports<video.TrafficSource>>[0], "calls">,
): PlaybackEvents {
  return usePlaybackReports({ ...viewing, calls: CALLS });
}
