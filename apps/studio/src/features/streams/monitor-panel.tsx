import type { live } from "@tokuly/api";
import {
  hlsHeldBackMs,
  type MediaSession,
  nextWays,
  openWays,
  shownWay,
  watchOverWhep,
  webrtcMayShow,
} from "@tokuly/webrtc";
import type Hls from "hls.js";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IconButton } from "#/components/button";
import { cn } from "#/lib/cn";

/** How long after a failed attempt the monitor tries again (a playlist takes a moment to exist). */
const RETRY_MS = 3000;

// Attaching the media aborts a play asked for before it; whether the picture runs is the element's to say.
const start = (element: HTMLVideoElement) => void element.play().catch(() => {});

/**
 * The streamer's monitor: the stream as a viewer gets it, from the media
 * server's playback URLs (`Stream.playback`, the owner's as soon as the
 * encoder is connected), not from the camera or OBS. Which way it comes is
 * decided as for a viewer (`nextWays`): a low-latency stream over WebRTC once
 * that has a picture with all of its sound, Low-Latency HLS otherwise. Each way
 * has a video element, WebRTC's over the other. The streamer can switch to
 * compare, and sees how far behind the picture is. Silent unless turned up, so it does not echo.
 */
export function MonitorPanel({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("studio");
  const playback = stream.playback;
  const lowLatency = Boolean(stream.summary?.lowLatency) && Boolean(playback?.whepUrl);
  // Not every system's webview has WebRTC.
  const canWebrtc = Boolean(playback?.whepUrl) && typeof RTCPeerConnection !== "undefined";
  const [ways, tell] = useReducer(nextWays, null, () => openWays(lowLatency && canWebrtc));
  const shown = shownWay(ways);
  const mayShow = webrtcMayShow(ways);
  const overWebrtc = ways.webrtc !== "off";
  const overHls = ways.hls !== "off";
  const [muted, setMuted] = useState(true);
  const [latency, setLatency] = useState<number | null>(null);
  /** WebRTC's last answer named no sound that is sure to be the stream's. */
  const [mute, setMute] = useState(false);
  /** What WebRTC has brought so far. */
  const [received, setReceived] = useState<MediaStream | null>(null);
  const hlsVideo = useRef<HTMLVideoElement>(null);
  const realtimeVideo = useRef<HTMLVideoElement>(null);
  const realtimeOnStage = useRef(false);
  // The URLs a session opened with; newer ones (a renewed token) are used by the next attempt.
  const latest = useRef(playback);
  latest.current = playback;
  /** Changing one opens that way again, and leaves the other alone. */
  const [webrtcAttempt, setWebrtcAttempt] = useState(0);
  const [hlsAttempt, setHlsAttempt] = useState(0);

  // WebRTC.
  useEffect(() => {
    const urls = latest.current;
    if (!urls || !overWebrtc) return;
    const abort = new AbortController();
    let session: MediaSession | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let isMute = false;
    const lost = () => {
      if (abort.signal.aborted || retry) return;
      // HLS goes on, or takes over: it always gets through.
      if (!realtimeOnStage.current && urls.hlsUrl) return tell("webrtc-over");
      tell("open");
      retry = setTimeout(() => setWebrtcAttempt((n) => n + 1), RETRY_MS);
    };
    watchOverWhep(
      urls.whepUrl,
      urls.token,
      {
        onMute: () => {
          isMute = true;
          if (urls.hlsUrl) tell("webrtc-mute");
        },
        onTrack: (media) => {
          for (const track of media.getAudioTracks()) track.enabled = false;
          setReceived(media);
        },
      },
      abort.signal,
    )
      .then((opened) => {
        if (abort.signal.aborted) return opened.close();
        session = opened;
        setMute(isMute);
        tell("webrtc-connected");
        opened.connection.addEventListener("connectionstatechange", () => {
          const state = opened.connection.connectionState;
          if (state === "failed" || state === "closed" || state === "disconnected") lost();
        });
      })
      .catch(lost);
    return () => {
      abort.abort();
      clearTimeout(retry);
      session?.close();
      setReceived(null);
    };
  }, [overWebrtc, webrtcAttempt]);

  // Its picture, once it may be shown.
  useEffect(() => {
    const element = realtimeVideo.current;
    if (!element || !received || !mayShow) return;
    const over = new AbortController();
    const pictured = () => {
      if (!over.signal.aborted) tell("webrtc-picture");
    };
    // Once it is painted; a window behind others may paint nothing.
    const arrived = () =>
      document.hidden ? pictured() : element.requestVideoFrameCallback(pictured);
    element.addEventListener("loadeddata", arrived, { once: true, signal: over.signal });
    element.srcObject = received;
    start(element);
    return () => {
      over.abort();
      element.srcObject = null;
    };
  }, [received, mayShow]);

  // The sound changes with the picture, in the same frame: this one starts as that of HLS is muted below.
  useLayoutEffect(() => {
    realtimeOnStage.current = shown === "webrtc";
    for (const track of received?.getAudioTracks() ?? []) track.enabled = shown === "webrtc";
  }, [shown, received]);

  const heldBack = hlsHeldBackMs(ways);
  useEffect(() => {
    if (heldBack === null) return;
    const timer = setTimeout(() => {
      if (latest.current?.hlsUrl) tell("held-back");
    }, heldBack);
    return () => clearTimeout(timer);
  }, [heldBack, webrtcAttempt]);

  // HLS.
  useEffect(() => {
    const element = hlsVideo.current;
    const urls = latest.current;
    if (!element || !urls || !overHls) return;
    const abort = new AbortController();
    let hls: Hls | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const again = () => {
      if (abort.signal.aborted) return;
      tell("hls-lost");
      retry = setTimeout(() => setHlsAttempt((n) => n + 1), RETRY_MS);
    };
    setLatency(null);
    void import("hls.js").then(({ default: HlsPlayer }) => {
      if (abort.signal.aborted) return;
      const once = { once: true, signal: abort.signal };
      if (!HlsPlayer.isSupported()) {
        // A webview without Media Source that plays HLS itself: the live edge minus the picture.
        element.src = urls.hlsUrl;
        element.addEventListener("error", again, once);
        const read = () => {
          const { audioTracks } = element as { audioTracks?: { length: number } };
          tell(audioTracks?.length === 0 ? "hls-without-sound" : "hls-with-sound");
        };
        element.addEventListener("loadedmetadata", read, once);
        start(element);
        timer = setInterval(() => {
          const ranges = element.seekable;
          if (ranges.length > 0) setLatency(ranges.end(ranges.length - 1) - element.currentTime);
        }, 1000);
        return;
      }
      const player = new HlsPlayer({ lowLatencyMode: true, backBufferLength: 30 });
      hls = player;
      player.on(HlsPlayer.Events.MANIFEST_PARSED, (_event, { audio }) => {
        tell(audio ? "hls-with-sound" : "hls-without-sound");
        start(element);
      });
      player.on(HlsPlayer.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        player.destroy();
        hls = null;
        again();
      });
      player.loadSource(urls.hlsUrl);
      player.attachMedia(element);
      timer = setInterval(() => {
        if (Number.isFinite(player.latency) && player.latency > 0) setLatency(player.latency);
      }, 1000);
    }, again);
    return () => {
      abort.abort();
      clearTimeout(retry);
      clearInterval(timer);
      hls?.destroy();
      element.removeAttribute("src");
      element.load();
    };
  }, [overHls, hlsAttempt]);

  /** The way that was asked for, by the stream's setting or by the streamer here. */
  const transport = overWebrtc ? "webrtc" : "hls";
  const latencyText =
    shown === "webrtc"
      ? t("live:player.latencyRealtime")
      : latency === null
        ? t("live:player.latencyUnknown")
        : t("live:player.latencySeconds", { count: Math.max(1, Math.round(latency)) });

  return (
    <section className="flex flex-col gap-3 rounded-card bg-surface p-4" data-testid="monitor">
      <header>
        <h2 className="font-black">{t("monitor.title")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("monitor.lead")}</p>
      </header>
      <div
        className="relative aspect-video overflow-hidden rounded-control bg-black"
        data-testid="monitor-video"
        data-transport={shown ?? transport}
        data-playing={shown !== null}
      >
        <video
          ref={hlsVideo}
          className="size-full object-contain"
          muted={muted || shown === "webrtc"}
          playsInline
          onPlaying={() => tell("hls-picture")}
          aria-label={t("monitor.title")}
          aria-hidden={shown === "webrtc"}
        />
        {overWebrtc && (
          <video
            ref={realtimeVideo}
            className="absolute inset-0 size-full object-contain"
            muted={muted}
            playsInline
            aria-label={t("monitor.title")}
            aria-hidden={shown !== "webrtc"}
          />
        )}
        {shown === null && (
          <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm font-bold text-white/80">
            {t("monitor.connecting")}
          </p>
        )}
        <span
          className="absolute top-2 left-2 rounded-full bg-black/70 px-2.5 py-1 text-xs font-black text-white"
          data-testid="monitor-latency"
        >
          {latencyText}
        </span>
        <IconButton
          label={muted ? t("live:player.soundOn") : t("live:player.soundOff")}
          className="absolute right-2 bottom-2 bg-black/60 text-white hover:bg-black/80"
          onClick={() => setMuted(!muted)}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </IconButton>
      </div>
      <fieldset className="flex flex-wrap items-center gap-2" aria-label={t("monitor.transport")}>
        <span className="text-xs font-bold text-ink-soft">{t("monitor.transport")}</span>
        {(
          [
            { value: "webrtc", label: t("monitor.webrtc"), disabled: !canWebrtc },
            { value: "hls", label: t("monitor.hls"), disabled: !playback?.hlsUrl },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={option.disabled}
            aria-pressed={transport === option.value}
            onClick={() => tell(option.value === "webrtc" ? "webrtc-wanted" : "webrtc-over")}
            className={cn(
              "h-8 rounded-full border-2 px-3 text-xs font-black disabled:opacity-40",
              transport === option.value
                ? "border-ink bg-sun text-[#17122b]"
                : "border-line text-ink-soft hover:text-ink",
            )}
          >
            {option.label}
          </button>
        ))}
        <span className="w-full text-xs text-ink-faint">
          {!lowLatency
            ? t("monitor.viewersHls")
            : mute && ways.hlsSound
              ? t("monitor.viewersHlsForSound")
              : t("monitor.viewersWebrtc")}
        </span>
      </fieldset>
    </section>
  );
}
