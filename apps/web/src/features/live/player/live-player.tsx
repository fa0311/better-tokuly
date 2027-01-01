import type { live } from "@tokuly/api";
import { durationClock } from "@tokuly/core/format";
import { asPlayer, recordingUrl } from "@tokuly/core/live";
import {
  hlsHeldBackMs,
  keepsUp,
  type MediaSession,
  nextWays,
  openWays,
  type Received,
  receivedOf,
  shownWay,
  WATCHED_SECONDS,
  watchOverWhep,
  webrtcMayShow,
} from "@tokuly/webrtc";
import type Hls from "hls.js";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Radio,
  Rewind,
  Settings,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import {
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { SettingsMenu } from "#/components/ui/menu";
import { Spinner } from "#/components/ui/spinner";
import { type QualityLevel, qualityLevels } from "#/features/video/player/levels";
import { useQualitySetting } from "#/features/video/player/settings-menu";
import { cn } from "#/lib/cn";
import { createHls, loadHls, onWeakConnection } from "#/lib/hls";
import { playRefused } from "#/lib/play-refused";
import { randomId } from "#/lib/random-id";
import { useTranslation } from "#/lib/use-translation";
import { loadableCap } from "./loadable-cap";
import { patientAbr } from "./patient-abr";

/** What other code can ask of a mounted live player. */
export interface LivePlayerHandle {
  /** Seconds since the stream went on air at the picture now on screen (the media timeline of chat and clips). */
  offsetSeconds(): number;
}

/** The parts of a stream's playback the player reads. */
export type PlayerStream = Pick<
  live.Playback,
  "hlsUrl" | "whepUrl" | "dvrUrl" | "dvrWindowSeconds" | "token" | "hasLowerQualities"
>;

export interface LivePlayerProps {
  /** The latest playback URLs. A session that is playing keeps the ones it opened with. */
  playback: PlayerStream;
  /** When the stream went on air (epoch milliseconds). */
  startedAtMs: number;
  /** The streamer's hint: start with WebRTC (sub-second) instead of HLS. */
  lowLatency: boolean;
  title?: string;
  poster?: string;
  /** Starts without sound (the streamer's own monitor). */
  muted?: boolean;
  /** Stands over the top of the picture, and comes and goes with the controls. */
  header?: ReactNode;
  /** The media session ended without being asked to: the page should read the stream again. */
  onSessionLost?(): void;
  ref?: Ref<LivePlayerHandle>;
  className?: string;
}

/** On wide screens what stands over the picture shows while the pointer or the focus is on it, or a menu of it is open. */
const WITH_POINTER =
  "transition-opacity focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-popup-open]]:opacity-100 md:opacity-0 [@media(hover:none)]:opacity-100";

/** Past this many seconds behind, the slider means "rewind" rather than "live". */
const LIVE_EDGE_SECONDS = 4;
/** A stream shorter than this has nothing to rewind to yet: the controls for it stand there, off. */
const REWIND_FROM_SECONDS = 10;
/** How long a stream in one quality may stand still before its qualities are read again. */
const STILL_ALONE_MS = 6000;
/** How often the qualities are read again while a viewer who looks for them has the menu open. */
const LOOK_AGAIN_MS = 4000;
/** How long a quality that could not be loaded is left out of the player's own choice. */
const PENALTY_MS = 30_000;
const RETRY_MS = 2000;
const MAX_RETRY_MS = 30_000;

/** The qualities a player knows, named after the short side, also for a stream held upright. */
function levelsOf(player: Hls): QualityLevel[] {
  return qualityLevels(
    player.levels.map(({ width, height, codecSet }) => ({
      height: Math.min(width, height),
      codecSet,
    })),
    player.loadLevel,
  );
}

/** Reads the qualities the server has now, beside the player that plays; none when it does not answer. Returns what stops it. */
function readLevels(url: string, then: (levels: QualityLevel[]) => void): () => void {
  let reader: Hls | undefined;
  let stopped = false;
  loadHls().then(
    ({ default: HlsPlayer }) => {
      if (stopped || !HlsPlayer.isSupported()) return;
      const reading = new HlsPlayer({ autoStartLoad: false });
      reader = reading;
      reading.on(HlsPlayer.Events.MANIFEST_PARSED, () => then(levelsOf(reading)));
      reading.on(HlsPlayer.Events.ERROR, (_event, { fatal }) => fatal && then([]));
      reading.loadSource(url);
    },
    () => !stopped && then([]),
  );
  return () => {
    stopped = true;
    reader?.destroy();
  };
}

/** When the picture on screen was recorded (epoch milliseconds), as the playlist dates it. */
function recordedAt(element: HTMLVideoElement | null, player: Hls | null): number | undefined {
  if (player) return player.playingDate?.getTime();
  // Where the browser plays HLS itself: the date of the start of its timeline (HTML, `getStartDate`).
  const start = (element as { getStartDate?(): Date } | null)?.getStartDate?.().getTime();
  return element && start ? start + element.currentTime * 1000 : undefined;
}

/** How long to wait before the next attempt after `failures` failed ones in a row. */
export function retryDelay(failures: number): number {
  return Math.min(MAX_RETRY_MS, RETRY_MS * 2 ** Math.max(0, failures));
}

/**
 * Plays a stream that is on air: WebRTC (WHEP) for sub-second latency where
 * the streamer asked for it, Low-Latency HLS otherwise and for as long as WebRTC
 * has no picture (`nextWays`), and the recording (DVR) for rewinding. Each of the
 * two has a video element: WebRTC's lies over the other and is empty until its
 * first picture is there. HLS has lower qualities
 * where the server makes them, and follows the connection; WebRTC has not, so a
 * connection that is too slow for it is moved to HLS. Shows how far behind
 * the picture is and brings the viewer back to the live edge.
 */
export function LivePlayer({
  playback,
  startedAtMs,
  lowLatency,
  title,
  poster,
  muted: startMuted = false,
  header,
  onSessionLost,
  ref,
  className,
}: LivePlayerProps) {
  const { t } = useTranslation("live");
  const { t: videoText } = useTranslation("video");
  const frame = useRef<HTMLDivElement>(null);
  /** What plays HLS and the recording. */
  const video = useRef<HTMLVideoElement>(null);
  /** What plays WebRTC. */
  const realtimeVideo = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const latest = useRef({ playback, onSessionLost, paused });
  useEffect(() => {
    latest.current = { playback, onSessionLost, paused };
  });
  const realtimeOnStage = useRef(false);
  /** What WebRTC has brought so far. */
  const [received, setReceived] = useState<MediaStream | null>(null);

  const canWebrtc = Boolean(playback.whepUrl) && typeof RTCPeerConnection !== "undefined";
  const [ways, tell] = useReducer(nextWays, null, () =>
    openWays(lowLatency && canWebrtc && !(playback.hasLowerQualities && onWeakConnection())),
  );
  const realtime = ways.webrtc !== "off";
  const shown = shownWay(ways);
  const mayShow = webrtcMayShow(ways);
  /**
   * The qualities this session has, `null` until its playlist was read (and where the browser plays HLS
   * itself). None is listed whose size is not known yet: a stream has that with its first pictures.
   */
  const [read, setRead] = useState<QualityLevel[] | null>(null);
  const levels = read ?? [];
  /** Which one plays, and which the viewer chose (its height; `null`: automatic). */
  const [playingLevel, setPlayingLevel] = useState(-1);
  /** The qualities the server has made since this session opened: the next one has them. */
  const [made, setMade] = useState<QualityLevel[] | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [choosing, setChoosing] = useState(false);
  const hlsPlayer = useRef<Hls | null>(null);
  const chosenNow = useRef<number | null>(null);
  /** The player of the recording while rewinding. */
  const recording = useRef<Hls | null>(null);
  /** Rewinding: the wall-clock moment the recording is played from; `null` at the live edge. */
  const [rewindFromMs, setRewindFromMs] = useState<number | null>(null);
  const atLive = rewindFromMs === null;
  /** Changing it opens new media sessions (a retry after the last one broke). */
  const [attempt, setAttempt] = useState(0);
  /** Changing it opens HLS again, and leaves WebRTC alone. */
  const [hlsAttempt, setHlsAttempt] = useState(0);
  /** Sent with every session this player opens: each takes the place of the one before in the viewer count. */
  const [secret] = useState(randomId);
  /** Media sessions that failed in a row; playing resets it. Spaces the retries out. */
  const failures = useRef(0);
  /** The picture stands still for want of data. */
  const [stalled, setStalled] = useState(true);
  const waiting = stalled || (atLive && shown === null);
  const [muted, setMuted] = useState(startMuted);
  /** The browser refused to start with sound: it plays muted until the viewer taps. */
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [latency, setLatency] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  /** The slider while it is being dragged (seconds behind live). */
  const [dragging, setDragging] = useState<number | null>(null);

  const dvrSeconds = playback.dvrUrl
    ? Math.max(0, Math.min(playback.dvrWindowSeconds, Math.floor((now - startedAtMs) / 1000)))
    : 0;

  const canRewind = dvrSeconds >= REWIND_FROM_SECONDS;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  /** The stream, or its recording from a moment on, opened anew. */
  const goTo = useCallback((fromMs: number | null) => {
    tell("open");
    setRewindFromMs(fromMs);
  }, []);
  const openAgain = useCallback(() => {
    tell("open");
    setAttempt((value) => value + 1);
  }, []);

  const start = useCallback((element: HTMLVideoElement, over: AbortSignal) => {
    if (latest.current.paused) return;
    element.play().catch((error: unknown) => {
      if (over.aborted || element.muted || !playRefused(error)) return;
      // Autoplay with sound was refused: start silent and offer the sound.
      element.muted = true;
      setMuted(true);
      setSoundBlocked(true);
      element.play().catch((again: unknown) => {
        if (!over.aborted && playRefused(again)) setPaused(true);
      });
    });
  }, []);

  // The media sessions. `attempt`, rewinding and the ways that are open decide when a new one opens;
  // fresh playback URLs alone do not (the one that plays keeps working).

  // The recording.
  useEffect(() => {
    const element = video.current;
    if (!element || rewindFromMs === null) return;
    const abort = new AbortController();
    const urls = latest.current.playback;
    setStalled(true);
    const seconds = Math.max(1, Math.ceil((Date.now() - rewindFromMs) / 1000));
    const url = recordingUrl(urls.dvrUrl, rewindFromMs, seconds);
    const toLive = () => {
      if (!abort.signal.aborted) goTo(null);
    };
    element.addEventListener("ended", toLive);
    element.addEventListener("error", toLive);
    loadHls().then(({ default: HlsPlayer }) => {
      if (abort.signal.aborted) return;
      if (!HlsPlayer.isSupported()) {
        element.src = url;
        start(element, abort.signal);
        return;
      }
      const player = createHls(HlsPlayer);
      recording.current = player;
      player.on(HlsPlayer.Events.MANIFEST_PARSED, () => start(element, abort.signal));
      player.on(HlsPlayer.Events.ERROR, (_event, { fatal }) => fatal && toLive());
      player.loadSource(url);
      player.attachMedia(element);
    }, toLive);
    return () => {
      abort.abort();
      recording.current?.destroy();
      recording.current = null;
      element.removeEventListener("ended", toLive);
      element.removeEventListener("error", toLive);
      element.removeAttribute("src");
      element.load();
    };
  }, [rewindFromMs, goTo, start]);

  // WebRTC. `attempt` opens it again.
  const overWebrtc = atLive && realtime;
  useEffect(() => {
    if (!overWebrtc) return;
    const abort = new AbortController();
    let session: MediaSession | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let watchTimer: ReturnType<typeof setInterval> | undefined;
    const urls = latest.current.playback;
    const lost = () => {
      if (abort.signal.aborted || retry) return;
      // HLS goes on, or takes over: it always gets through.
      if (!realtimeOnStage.current && urls.hlsUrl) return tell("webrtc-over");
      latest.current.onSessionLost?.();
      retry = setTimeout(openAgain, retryDelay(failures.current));
      failures.current += 1;
    };
    watchOverWhep(
      asPlayer(urls.whepUrl, secret),
      urls.token,
      {
        onMute: () => {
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
        tell("webrtc-connected");
        let looks: Received[] = [];
        watchTimer = setInterval(async () => {
          const { hasLowerQualities, hlsUrl } = latest.current.playback;
          // A hidden page or a paused player decodes nothing, however fast the connection.
          if (!hasLowerQualities || !hlsUrl || document.hidden || realtimeVideo.current?.paused) {
            looks = [];
            return;
          }
          const look = receivedOf(await opened.connection.getStats());
          if (look) looks = [...looks, look].slice(-WATCHED_SECONDS);
          if (!abort.signal.aborted && !keepsUp(looks)) tell("webrtc-over");
        }, 1000);
        opened.connection.addEventListener("connectionstatechange", () => {
          const state = opened.connection.connectionState;
          if (state === "failed" || state === "closed" || state === "disconnected") lost();
        });
      })
      .catch(lost);
    return () => {
      abort.abort();
      clearTimeout(retry);
      clearInterval(watchTimer);
      session?.close();
      setReceived(null);
    };
  }, [overWebrtc, attempt, secret, openAgain]);

  // Its picture, once it may be shown.
  useEffect(() => {
    const element = realtimeVideo.current;
    if (!element || !received || !mayShow) return;
    const over = new AbortController();
    const pictured = () => {
      if (over.signal.aborted || latest.current.paused) return;
      failures.current = 0;
      tell("webrtc-picture");
    };
    // Once it is painted; a page in the background paints nothing, and is only listened to.
    const arrived = () =>
      document.hidden ? pictured() : element.requestVideoFrameCallback(pictured);
    element.addEventListener("loadeddata", arrived, { once: true, signal: over.signal });
    element.srcObject = received;
    start(element, over.signal);
    return () => {
      over.abort();
      element.srcObject = null;
    };
  }, [received, mayShow, start]);

  // The sound changes with the picture, in the same frame: this one starts as that of HLS is muted below.
  useLayoutEffect(() => {
    realtimeOnStage.current = shown === "webrtc";
    if (shown === "webrtc") setStalled(false);
    for (const track of received?.getAudioTracks() ?? []) track.enabled = shown === "webrtc";
  }, [shown, received]);

  const heldBack = atLive && !paused ? hlsHeldBackMs(ways) : null;
  useEffect(() => {
    if (heldBack === null) return;
    const timer = setTimeout(() => {
      if (latest.current.playback.hlsUrl) tell("held-back");
    }, heldBack);
    return () => clearTimeout(timer);
  }, [heldBack, attempt]);

  // HLS. The attempts open it again.
  const overHls = atLive && ways.hls !== "off";
  useEffect(() => {
    const element = video.current;
    if (!element || !overHls) return;
    const abort = new AbortController();
    let hls: Hls | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let latencyTimer: ReturnType<typeof setInterval> | undefined;
    let chosenTimer: ReturnType<typeof setTimeout> | undefined;
    /** How often in a row the quality the viewer chose was not there. */
    let missed = 0;
    const urls = latest.current.playback;
    setStalled(true);
    setLatency(null);
    const again = (lost: boolean) => {
      if (abort.signal.aborted) return;
      if (lost) latest.current.onSessionLost?.();
      retry = setTimeout(() => {
        tell("hls-lost");
        setHlsAttempt((value) => value + 1);
      }, retryDelay(failures.current));
      failures.current += 1;
    };
    loadHls().then(
      ({ default: HlsPlayer }) => {
        if (abort.signal.aborted) return;
        if (!HlsPlayer.isSupported()) {
          // Browsers that play HLS themselves (iPhones).
          element.src = asPlayer(urls.hlsUrl, secret);
          element.addEventListener(
            "loadedmetadata",
            () => {
              const { audioTracks } = element as { audioTracks?: { length: number } };
              tell(audioTracks?.length === 0 ? "hls-without-sound" : "hls-with-sound");
            },
            { once: true, signal: abort.signal },
          );
          element.addEventListener("error", () => again(true), {
            once: true,
            signal: abort.signal,
          });
          start(element, abort.signal);
          return;
        }
        const player = createHls(HlsPlayer, {
          lowLatencyMode: true,
          backBufferLength: 30,
          abrController: patientAbr(HlsPlayer),
          capLevelController: loadableCap(HlsPlayer),
          errorPenaltyExpireMs: PENALTY_MS,
          // About a second is loaded ahead: a connection that slows down has to show before that.
          abrEwmaFastLive: 0.5,
          abrEwmaSlowLive: 2,
        });
        hls = player;
        hlsPlayer.current = player;
        const playChosen = () => {
          const level = levelsOf(player).find(({ height }) => height === chosenNow.current);
          if (level && player.autoLevelEnabled) player.loadLevel = level.index;
        };
        player.on(HlsPlayer.Events.MANIFEST_PARSED, (_event, { audio }) => {
          tell(audio ? "hls-with-sound" : "hls-without-sound");
          setRead(levelsOf(player));
          setMade(null);
          playChosen();
          start(element, abort.signal);
        });
        player.on(HlsPlayer.Events.LEVEL_SWITCHED, (_event, { level }) => {
          setPlayingLevel(level);
          const plays = levelsOf(player).find(({ index }) => index === level);
          if (plays?.height === chosenNow.current) missed = 0;
        });
        player.on(HlsPlayer.Events.ERROR, (_event, data) => {
          // Refused by the media server: the viewer may have lost access (unfriended, blocked,
          // the stream made private). The page reads the stream again to find out.
          const status = data.response?.code ?? 0;
          const refused = status === 401 || status === 403;
          if (!refused && !data.fatal) {
            // hls.js goes on in another quality and chooses by itself from then on (its
            // `preserveManualLevelOnError` would let the picture stand still instead). The one the
            // viewer chose is asked for again, at longer and longer intervals while it is away.
            if (chosenNow.current === null || !player.autoLevelEnabled || chosenTimer) return;
            missed += 1;
            chosenTimer = setTimeout(() => {
              chosenTimer = undefined;
              playChosen();
            }, retryDelay(missed));
            return;
          }
          player.destroy();
          hls = null;
          // The playlist of a stream that just went on air takes a moment to exist: a plain
          // network error is retried, anything else asks the page.
          again(refused || data.type !== HlsPlayer.ErrorTypes.NETWORK_ERROR);
        });
        player.loadSource(asPlayer(urls.hlsUrl, secret));
        player.attachMedia(element);
        latencyTimer = setInterval(() => {
          if (Number.isFinite(player.latency) && player.latency > 0) setLatency(player.latency);
        }, 1000);
        // The player's code did not arrive: tried again a moment later, like a lost stream.
      },
      () => again(false),
    );
    return () => {
      abort.abort();
      clearTimeout(retry);
      clearInterval(latencyTimer);
      clearTimeout(chosenTimer);
      hlsPlayer.current = null;
      setPlayingLevel(-1);
      hls?.destroy();
      element.removeAttribute("src");
      element.load();
    };
  }, [overHls, attempt, hlsAttempt, secret, start]);

  // The qualities, and an open menu of them, stay through a session that opens again: the control keeps
  // its place and names what the viewer chose. They go with what has none.
  const hasQualities = atLive && !realtime;
  useEffect(() => {
    if (hasQualities) return;
    setRead(null);
    setMade(null);
    setChoosing(false);
  }, [hasQualities]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  // The playlist is read once, and the server may not have had the lower qualities yet. A picture that
  // stands still for want of one asks again.
  const single = hasQualities && playback.hasLowerQualities && read !== null && read.length < 2;
  const standsStill = waiting && !paused && single;
  // Counted again for every session.
  useEffect(() => {
    if (!standsStill) return;
    const timer = setTimeout(openAgain, STILL_ALONE_MS);
    return () => clearTimeout(timer);
  }, [standsStill, attempt, openAgain]);

  // A stream has its own quality alone until the server has made the others. A picture that runs is not
  // stopped for them; whoever looks for them in the menu is told, and gets them once they are there.
  const notReady = single && !made;
  const looksFor = notReady && choosing;
  useEffect(() => {
    if (!looksFor) return;
    let stop = () => {};
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = () => {
      stop = readLevels(latest.current.playback.hlsUrl, (now) => {
        stop();
        if (now.length > 1) setMade(now);
        else timer = setTimeout(look, LOOK_AGAIN_MS);
      });
    };
    look();
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [looksFor]);

  /** Seconds the picture on screen lies behind the live edge. */
  const behind = () => {
    const element = video.current;
    if (rewindFromMs !== null)
      return Math.max(
        0,
        (Date.now() - (recordedAt(element, recording.current) ?? rewindFromMs)) / 1000,
      );
    return shown === "webrtc" ? 0 : (latency ?? 0);
  };
  useImperativeHandle(ref, () => ({
    offsetSeconds: () => Math.max(0, (Date.now() - startedAtMs) / 1000 - behind()),
  }));

  const rewindTo = (secondsBehind: number) => {
    setPaused(false);
    if (secondsBehind < LIVE_EDGE_SECONDS) goTo(null);
    else goTo(Math.max(startedAtMs, Date.now() - secondsBehind * 1000));
  };
  const toggle = () => {
    const element = shown === "webrtc" ? realtimeVideo.current : video.current;
    if (!element) return;
    if (!paused) {
      setPaused(true);
      video.current?.pause();
      realtimeVideo.current?.pause();
      return;
    }
    setPaused(false);
    // A live picture that was paused is stale: come back at the live edge.
    if (atLive) openAgain();
    else void element.play().catch((error: unknown) => playRefused(error) && setPaused(true));
  };
  const toggleRealtime = () => {
    tell(realtime ? "webrtc-over" : "webrtc-wanted");
    if (!paused) return;
    setPaused(false);
    openAgain();
  };
  const toggleSound = () => {
    setMuted(!muted);
    setSoundBlocked(false);
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.current?.requestFullscreen?.().catch(() => {});
  };

  const offered = made ?? levels;
  const chooseLevel = (index: number) => {
    const height = offered.find((level) => level.index === index)?.height ?? null;
    chosenNow.current = height;
    setChosen(height);
    if (made) openAgain();
    // From the next segment on: what is loaded plays out, so the picture does not stop.
    else if (hlsPlayer.current) hlsPlayer.current.nextLevel = index;
  };
  const playingHeight = levels.find((level) => level.index === playingLevel)?.height;
  const quality = useQualitySetting({
    levels: offered,
    level: offered.find(({ height }) => height === chosen)?.index ?? -1,
    playingLevel: offered.find(({ height }) => height === playingHeight)?.index ?? -1,
    notReady,
    onLevel: chooseLevel,
  });

  const shownBehind = dragging ?? Math.round(behind());
  const latencyText = !atLive
    ? t("player.behind", { clock: clock(shownBehind) })
    : shown === "webrtc"
      ? t("player.latencyRealtime")
      : latency === null
        ? t("player.latencyUnknown")
        : t("player.latencySeconds", { count: Math.max(1, Math.round(latency)) });

  return (
    <div
      ref={frame}
      className={cn(
        "group relative aspect-video w-full overflow-hidden bg-black text-white [container:player/size]",
        !fullscreen && "md:rounded-2xl",
        className,
      )}
      data-testid="live-player"
      data-transport={atLive ? (shown ?? (realtime ? "webrtc" : "hls")) : "dvr"}
      data-playing={!waiting && !paused}
      data-quality={playingHeight}
    >
      <video
        ref={video}
        className="size-full object-contain"
        playsInline
        autoPlay={!paused}
        muted={muted || shown === "webrtc"}
        poster={shown === "webrtc" ? undefined : poster}
        aria-label={title}
        aria-hidden={shown === "webrtc"}
        onClick={toggle}
        onPlaying={() => {
          failures.current = 0;
          setStalled(false);
          setPaused(false);
          tell("hls-picture");
        }}
        // What HLS still says of itself on its way out is not about the picture that plays now.
        onWaiting={() => !realtimeOnStage.current && setStalled(true)}
        onPause={() => setPaused(true)}
        onVolumeChange={(event) => shown !== "webrtc" && setMuted(event.currentTarget.muted)}
      />
      {overWebrtc && (
        <video
          ref={realtimeVideo}
          className={cn(
            "absolute inset-0 size-full object-contain",
            shown !== "webrtc" && "pointer-events-none",
          )}
          playsInline
          muted={muted}
          aria-label={title}
          aria-hidden={shown !== "webrtc"}
          data-testid="live-realtime"
          onClick={toggle}
          onPlaying={() => {
            if (shown !== "webrtc") return;
            setStalled(false);
            setPaused(false);
          }}
          onWaiting={() => shown === "webrtc" && setStalled(true)}
          onPause={() => shown === "webrtc" && setPaused(true)}
          onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        />
      )}
      {waiting && !paused && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <Spinner className="size-10 text-white" />
        </div>
      )}
      {header && <div className={cn("absolute inset-x-0 top-0", WITH_POINTER)}>{header}</div>}
      {/* Where it would reach the controls or the header, the sound's own control asks for the tap instead. */}
      {soundBlocked && (
        <button
          type="button"
          onClick={toggleSound}
          className={cn(
            "pressable absolute left-1/2 hidden h-10 -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 text-sm font-black whitespace-nowrap text-[#17122b] [@container_player_(min-width:20rem)_and_(min-height:11rem)]:flex",
            header ? "top-14" : "top-3",
          )}
        >
          <VolumeX className="size-4" />
          {t("player.unmute")}
        </button>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex flex-col gap-1 scrim-bottom px-3 pt-8 pb-2",
          WITH_POINTER,
        )}
      >
        {playback.dvrUrl && (
          <input
            type="range"
            aria-label={t("player.rewindSlider")}
            aria-valuetext={
              shownBehind < LIVE_EDGE_SECONDS
                ? t("player.live")
                : t("player.behind", { clock: clock(shownBehind) })
            }
            min={0}
            max={Math.max(1, dvrSeconds)}
            disabled={!canRewind}
            step={1}
            value={Math.max(1, dvrSeconds) - (canRewind ? Math.min(dvrSeconds, shownBehind) : 0)}
            onChange={(event) => setDragging(dvrSeconds - Number(event.target.value))}
            onPointerUp={() => {
              if (dragging !== null) rewindTo(dragging);
              setDragging(null);
            }}
            onKeyUp={() => {
              if (dragging !== null) rewindTo(dragging);
              setDragging(null);
            }}
            className="h-1.5 w-full cursor-pointer accent-[var(--live)] disabled:cursor-default disabled:opacity-40"
          />
        )}
        {/* In a narrow frame (an embed) what the player does without goes first, so that the rest stays in the picture. */}
        <div className="@container relative flex items-center gap-1">
          <ControlButton label={paused ? t("player.play") : t("player.pause")} onClick={toggle}>
            {paused ? (
              <Play className="size-5 fill-current" />
            ) : (
              <Pause className="size-5 fill-current" />
            )}
          </ControlButton>
          {soundBlocked && (
            <ControlButton
              label={t("player.unmute")}
              onClick={toggleSound}
              className="bg-white text-[#17122b] enabled:hover:bg-white/90 [@container_player_(min-width:20rem)_and_(min-height:11rem)]:hidden"
            >
              <VolumeX className="size-5" />
            </ControlButton>
          )}
          <ControlButton
            label={muted ? t("player.soundOn") : t("player.soundOff")}
            onClick={toggleSound}
            className={cn(
              soundBlocked &&
                "hidden [@container_player_(min-width:20rem)_and_(min-height:11rem)]:grid",
            )}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </ControlButton>
          {playback.dvrUrl && (
            <ControlButton
              label={t("player.back10")}
              disabled={!canRewind}
              onClick={() => rewindTo(Math.min(dvrSeconds, behind() + 10))}
              className="@max-[20.5rem]:hidden"
            >
              <Rewind className="size-5" />
            </ControlButton>
          )}
          {atLive ? (
            <span className="ml-1 flex h-7 items-center gap-1.5 rounded-full bg-live px-2.5 text-xs font-black text-[#17122b] tracking-wide @max-[10rem]:hidden">
              <Radio className="size-3.5" />
              <span className="@max-[20.5rem]:sr-only">{t("player.live")}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => rewindTo(0)}
              className="pressable ml-1 flex h-7 items-center gap-1.5 rounded-full bg-white px-2.5 text-xs font-black text-[#17122b]"
            >
              <Radio className="size-3.5" />
              <span className="@max-[18rem]:sr-only">{t("player.jumpToLive")}</span>
            </button>
          )}
          {/* Beside the controls only where it can be read whole; else over them, as in the app's player. */}
          <span
            className="ml-1 min-w-0 truncate text-xs font-bold @max-[28rem]:absolute @max-[28rem]:bottom-full @max-[28rem]:left-0 @max-[28rem]:mb-3.5 @max-[28rem]:ml-0 @max-[28rem]:rounded-full @max-[28rem]:bg-black/55 @max-[28rem]:px-2 @max-[28rem]:py-0.5 @max-[13rem]:sr-only"
            data-testid="live-latency"
          >
            {latencyText}
          </span>
          <span className="flex-1" />
          {/* First in the group that is aligned to the end: it comes and goes without moving the others. */}
          {(offered.length > 1 || notReady) && (
            <SettingsMenu
              open={choosing}
              onOpenChange={setChoosing}
              trigger={
                <button
                  type="button"
                  aria-label={videoText("player.settings")}
                  title={videoText("player.settings")}
                  className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-white/20 @max-[18rem]:hidden"
                >
                  <Settings className="size-5" />
                </button>
              }
              container={fullscreen ? frame : undefined}
              title={videoText("player.settings")}
              settings={[quality]}
              data-testid="live-settings"
            />
          )}
          {atLive && canWebrtc && Boolean(playback.hlsUrl) && (
            <button
              type="button"
              aria-pressed={realtime}
              aria-label={t("player.lowLatencyToggle")}
              title={t("player.lowLatencyToggle")}
              onClick={toggleRealtime}
              className={cn(
                "flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-black whitespace-nowrap @max-[20.5rem]:hidden",
                realtime ? "bg-lime text-[#17122b]" : "bg-black/55 hover:bg-black/75",
              )}
            >
              <Zap className="size-3.5" />
              <span className="max-sm:sr-only">{t("player.lowLatency")}</span>
            </button>
          )}
          <ControlButton
            label={fullscreen ? t("player.exitFullscreen") : t("player.fullscreen")}
            onClick={toggleFullscreen}
          >
            {fullscreen ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
          </ControlButton>
        </div>
      </div>
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  disabled,
  className,
  children,
}: {
  label: string;
  onClick(): void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full enabled:hover:bg-white/20 disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** `m:ss` (or `h:mm:ss`) for a number of seconds. */
export function clock(seconds: number): string {
  return durationClock(Math.floor(seconds));
}
