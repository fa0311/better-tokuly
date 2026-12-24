import { createInstance } from "i18next";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { LivePlayer } from "#/features/live/player/live-player";
import { type PlaybackCalls, usePlaybackReports } from "#/features/video/player/playback-reports";
import { type PlayerHandle, VideoPlayer } from "#/features/video/player/player";
import type { EmbedRecording, EmbedStream } from "#/lib/playable";
import type { Given } from "./given";
import { EmbedHeader } from "./header";
import { RpcError, rpc } from "./rpc";
import { stayReports } from "./stay";

/** Draws the player over the cover the server drew, already playing: somebody pressed play. */
export function play(stage: HTMLElement, given: Given): void {
  const i18n = createInstance();
  void i18n.use(initReactI18next).init({
    lng: given.language,
    resources: { [given.language]: given.words },
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  const root = document.createElement("div");
  root.className = "absolute inset-0";
  stage.append(root);
  flushSync(() =>
    createRoot(root).render(
      <I18nextProvider i18n={i18n}>
        <Player given={given} />
      </I18nextProvider>,
    ),
  );
}

function Player({ given }: { given: Given }) {
  if (given.stream) return <Stream given={given} stream={given.stream} />;
  if (!given.recording) return null;
  return given.thing.kind === "short" ? (
    <Short given={given} recording={given.recording} />
  ) : (
    <Video given={given} recording={given.recording} />
  );
}

const headerOf = ({ thing, title, words }: Given) => (
  <EmbedHeader
    thing={thing}
    title={title}
    onTokuly={(words.embed as { onTokuly: string }).onTokuly}
  />
);

const sourceOf = ({ thing }: Given, recording: EmbedRecording) => ({
  hlsUrl: recording.hlsUrl,
  mp4Url: recording.mp4Url,
  storyboardUrl: recording.storyboardUrl,
  durationSeconds: recording.durationSeconds,
  poster: { url: thing.poster },
});

/**
 * The server draws the page as the viewer may see it now: with the addresses of now, or saying that
 * there is nothing to watch.
 */
const drawAgain = (): Promise<never> => {
  window.location.reload();
  return new Promise(() => {});
};

/** The player fills the frame, whatever its shape; the picture is contained in it. */
const FILL = "aspect-auto h-full";

const CALLS: PlaybackCalls<"TRAFFIC_SOURCE_EXTERNAL"> = {
  startPlayback: async (request) => {
    const answer = await rpc("tokuly.video.v1.PlaybackService/StartPlayback", request);
    return {
      sessionId: answer.sessionId ?? "",
      reportIntervalSeconds: answer.reportIntervalSeconds ?? 0,
      viewCount: BigInt(answer.viewCount ?? 0),
    };
  },
  reportPlayback: async (report) => {
    const answer = await rpc("tokuly.video.v1.PlaybackService/ReportPlayback", report);
    return { viewCount: BigInt(answer.viewCount ?? 0) };
  },
  isSessionGone: (error) => error instanceof RpcError && error.gone,
  reportOnLeave: (report) =>
    void rpc("tokuly.video.v1.PlaybackService/ReportPlayback", report, { leaving: true }).catch(
      () => {},
    ),
};

/** A view counts as on the watch page, by the same rule: once enough of the video was watched. */
function Video({ given, recording }: { given: Given; recording: EmbedRecording }) {
  const player = useRef<PlayerHandle>(null);
  const events = usePlaybackReports({
    videoId: given.thing.id,
    player,
    source: "TRAFFIC_SOURCE_EXTERNAL",
    calls: CALLS,
  });
  const [source] = useState(() => sourceOf(given, recording));
  return (
    <VideoPlayer
      ref={player}
      source={source}
      readAgain={drawAgain}
      title={given.title}
      header={headerOf(given)}
      chapters={recording.chapters}
      subtitles={recording.subtitles}
      autoPlay
      shortcuts
      className={FILL}
      {...events}
    />
  );
}

/** A view counts as in the feed, by the same rule: the stay is reported when it ends. */
function Short({ given, recording }: { given: Given; recording: EmbedRecording }) {
  const shortId = given.thing.id;
  const [stay] = useState(() =>
    stayReports((watched) => {
      const report = { shortId, source: "PLAYBACK_SOURCE_SHARE_LINK", ...watched } as const;
      void rpc(
        "tokuly.shorts.v1.ShortFeedService/ReportPlayback",
        { reports: [report] },
        { leaving: true },
      ).catch(() => {});
    }),
  );
  useEffect(() => {
    const { leave } = stay;
    const onVisibility = () => (document.visibilityState === "hidden" ? leave() : stay.comeBack());
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [stay]);
  const [source] = useState(() => sourceOf(given, recording));
  return (
    <VideoPlayer
      source={source}
      readAgain={drawAgain}
      title={given.title}
      header={headerOf(given)}
      autoPlay
      shortcuts
      className={FILL}
      onPause={() => stay.moves(false)}
      onEnded={stay.complete}
      onWaiting={(waiting) => stay.moves(!waiting)}
    />
  );
}

/** One viewer of a stream for as long as the page is open: nothing is kept to know them again by. */
const viewerId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

/** Plays the stream and keeps the viewer in the audience, as the stream's page does, until it is over. */
function Stream({ given, stream }: { given: Given; stream: EmbedStream }) {
  const [playback, setPlayback] = useState(stream.playback);
  const streamId = given.thing.id;
  const again = useRef<() => void>(undefined);
  useEffect(() => {
    const clientId = viewerId();
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let seconds = stream.reportIntervalSeconds;
    const report = async () => {
      clearTimeout(timer);
      try {
        const answer = await rpc("tokuly.live.v1.LiveStreamService/ReportWatching", {
          streamId,
          clientId,
        });
        if (stopped) return;
        // Over: the server draws the end, or the recording.
        if (answer.status !== "STREAM_STATUS_LIVE") return window.location.reload();
        seconds = answer.reportIntervalSeconds || seconds;
        const next = answer.playback;
        if (next) setPlayback((current) => ({ ...current, ...next }));
      } catch (error) {
        // Not for everybody any more; anything else is made up for next time.
        if (error instanceof RpcError && error.gone) return window.location.reload();
      }
      if (!stopped) timer = setTimeout(report, seconds * 1000);
    };
    again.current = () => void report();
    void report();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [streamId, stream.reportIntervalSeconds]);
  return (
    <LivePlayer
      playback={playback}
      startedAtMs={stream.startedAtMs}
      lowLatency={stream.lowLatency}
      title={given.title}
      poster={given.thing.poster || undefined}
      header={headerOf(given)}
      onSessionLost={() => again.current?.()}
      className={`${FILL} md:rounded-none`}
    />
  );
}
