import type { live } from "@tokuly/api";
import { durationClock } from "@tokuly/core/format";
import { asPlayer, recordingUrl } from "@tokuly/core/live";
import { hlsHeldBackMs, nextWays, openWays, shownWay, webrtcMayShow } from "@tokuly/webrtc/ways";
import { useEventListener } from "expo";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import {
  Maximize,
  Pause,
  Play,
  Radio,
  Rewind,
  Settings,
  Volume2,
  VolumeX,
} from "lucide-react-native";
import { type Ref, useEffect, useImperativeHandle, useReducer, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Platform, Pressable, Text, View } from "react-native";
import { useDebouncedCallback } from "use-debounce";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { Slider } from "#/components/slider";
import { SteadyText } from "#/components/steady-text";
import { VideoStage } from "#/components/video-stage";
import { useAppInFront } from "#/lib/app-state";
import { mediaUrl } from "#/lib/config";
import { useSharedFilm } from "#/lib/film-heard";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { type Quality, qualitiesOf, readQualities, sideOf } from "./qualities";
import { RealtimePicture } from "./realtime-picture";

/** How long to wait before opening the media again after the n-th failure in a row. */
export function retryDelay(failures: number): number {
  return Math.min(15_000, 1000 * 2 ** failures);
}

/** How long a stream in one quality may stand still before its qualities are read again. */
const STILL_ALONE_MS = 6000;
/** How often the qualities are read again while a viewer who looks for them has the sheet open. */
const LOOK_AGAIN_MS = 4000;

/** A stream shorter than this has nothing to rewind to yet: the controls for it stand there, off, as on the web. */
const REWIND_FROM_SECONDS = 10;
/** The slider rests this long before the picture goes there: it says where the thumb is, not that it was let go. */
const SETTLE_MS = 350;

/** A picture this many seconds behind is no longer live, as on the web. */
const LIVE_EDGE_SECONDS = 4;
/** How far behind the live edge a low-latency stream aims to play (iOS honours it). */
const LOW_LATENCY_OFFSET_SECONDS = 2;

export interface LivePlayerHandle {
  /** Seconds since the stream went on air at the picture now on screen, as the web's. */
  offsetSeconds(): number;
}

interface LivePlayerProps {
  handle?: Ref<LivePlayerHandle>;
  playback: live.Playback;
  /** When the stream went on air (epoch milliseconds). */
  startedAtMs: number;
  /** The streamer's hint: start with next to no delay. */
  lowLatency: boolean;
  poster?: string;
  /** Starts without sound (the streamer's own monitor, which would echo). */
  muted?: boolean;
  onSessionLost(): void;
}

/**
 * The picture of a stream that is on air, as the web's: over WebRTC where the
 * streamer asked for next to no delay (`RealtimePicture`), else, or for as long
 * as that has no picture (`nextWays`), as Low-Latency HLS: the media server's `hls_url`, which AVPlayer
 * (iOS) and ExoPlayer (Android) play natively, partial segments included.
 * Rewinding plays the recording (`dvr_url`) from that moment on.
 *
 * One media session is opened per `attempt`: fresh playback URLs alone do
 * not open a new one (the one that plays keeps working). When playback
 * fails — the playlist of a stream that just went on air is not there yet,
 * the token ran out, the viewer lost access — `onSessionLost` lets the
 * screen read the stream again, and the media is opened again a moment
 * later with the URLs the cache holds by then.
 *
 * The device's player reads the playlist once and chooses among its qualities
 * by the connection. A stream has its own alone until the server has made the
 * others: the gear says so, and offers them once they are there, as the web's.
 *
 * A picture that stood still is behind afterwards, and the device's player
 * hardly catches up. Nothing jumps while somebody watches: what says that the
 * picture is live becomes the way back to it, a new session at the live edge. A
 * live picture that was paused is stale: it goes on at the live edge too.
 */
export function LivePlayer(props: LivePlayerProps) {
  const inFront = useAppInFront();
  const [fullScreen, setFullScreen] = useState(false);
  if (!inFront && !fullScreen) return <VideoStage>{null}</VideoStage>;
  return <Player {...props} onFullScreen={setFullScreen} />;
}

function Player({
  handle,
  playback,
  startedAtMs,
  lowLatency,
  poster,
  muted: startMuted = false,
  onSessionLost,
  onFullScreen,
}: LivePlayerProps & { onFullScreen(shown: boolean): void }) {
  const { t } = useTranslation("live");
  const { t: videoText } = useTranslation("video");
  // The newest URLs and callback, read when a session opens (not a reason to open one).
  const latest = useRef({ playback, onSessionLost });
  latest.current = { playback, onSessionLost };
  const [attempt, setAttempt] = useState(0);
  /** Changing it opens HLS again, and leaves WebRTC alone. */
  const [hlsAttempt, setHlsAttempt] = useState(0);
  const session = attempt + hlsAttempt;
  const canBeRealtime = Boolean(playback.whepUrl);
  const [ways, tell] = useReducer(nextWays, null, () => openWays(lowLatency && canBeRealtime));
  const realtime = ways.webrtc !== "off";
  const shown = shownWay(ways);
  /** WebRTC's picture is on the stage, also before that is drawn. */
  const realtimeNow = useRef(false);
  realtimeNow.current = shown === "webrtc";
  /** Only a texture lies over the picture of WebRTC on Android; it stays what it was made as. */
  const [surface] = useState(canBeRealtime ? ("textureView" as const) : ("surfaceView" as const));
  /** Rewinding: the moment the recording is played from (epoch milliseconds); `null` at the live edge. */
  const [rewindFromMs, setRewindFromMs] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedNow = useRef(false);
  pausedNow.current = paused;
  /** The slider while it moves (seconds behind live). */
  const [dragging, setDragging] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now);
  const view = useRef<VideoView>(null);
  /** Full screen was asked for: it opens once the device's own player is there. */
  const [full, setFull] = useState(false);
  /** It had next to no delay before full screen, and has it again after. */
  const wasRealtime = useRef(false);
  /** Sent with every session this player opens: each takes the place of the one before in the viewer count. */
  const [secret] = useState(randomUUID);
  const failures = useRef(0);
  const retry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [muted, setMuted] = useState(startMuted);
  /** The device's player has nothing to play, by its own word: only then WebRTC is heard, never both at once. */
  const [ended, setEnded] = useState(true);
  /** The picture stands still for want of data. */
  const [stalled, setStalled] = useState(true);
  /** Seconds behind the live edge; `null` until the session that opened last plays. */
  const [offset, setOffset] = useState<number | null>(null);
  const opening = useRef(true);
  /** The qualities of the session that opened last; `null` until its playlist was read. */
  const [read, setRead] = useState<{ session: number; qualities: Quality[] } | null>(null);
  /** The qualities the server has made since: the next session has them. */
  const [made, setMade] = useState<Quality[] | null>(null);
  /** The most the viewer wants; `null`: automatic. */
  const [chosen, setChosen] = useState<Quality | null>(null);
  const [sheet, setSheet] = useState<"settings" | "quality" | null>(null);

  const player = useVideoPlayer(null, (created) => {
    created.staysActiveInBackground = false;
  });

  const atLive = rewindFromMs === null;
  const overWebrtc = realtime && atLive;
  const overHls = atLive && ways.hls !== "off";
  const waiting = stalled || (atLive && shown === null);

  // The attempts, rewinding and the ways that are open decide when the device's player opens a new session.
  useEffect(() => {
    if (atLive && !overHls) {
      opening.current = true;
      void player.replaceAsync(null);
      return;
    }
    const { hlsUrl, dvrUrl } = latest.current.playback;
    const uri = mediaUrl(
      rewindFromMs === null
        ? asPlayer(hlsUrl, secret)
        : recordingUrl(
            dvrUrl,
            rewindFromMs,
            Math.max(1, Math.ceil((Date.now() - rewindFromMs) / 1000)),
          ),
    );
    if (!uri) return;
    // It is what a retry that still waits would open.
    clearTimeout(retry.current);
    setStalled(true);
    opening.current = true;
    setOffset(null);
    void player.replaceAsync({ uri, contentType: "hls" }).then(() => {
      if (lowLatency && rewindFromMs === null)
        player.targetOffsetFromLive = LOW_LATENCY_OFFSET_SECONDS;
      if (!pausedNow.current) player.play();
    });
  }, [player, session, lowLatency, secret, atLive, overHls, rewindFromMs]);

  const heldBack = atLive && !paused ? hlsHeldBackMs(ways) : null;
  useEffect(() => {
    if (heldBack === null) return;
    const timer = setTimeout(() => {
      if (latest.current.playback.hlsUrl) tell("held-back");
    }, heldBack);
    return () => clearTimeout(timer);
  }, [heldBack, attempt]);

  // Beside WebRTC the phone's voice has the sound of the system for both: asking for it as well would
  // take it away, or lose it and pause.
  useEffect(() => {
    player.audioMixingMode = overWebrtc ? "mixWithOthers" : "auto";
  }, [player, overWebrtc]);

  const heard = useSharedFilm(player, muted);

  useEffect(() => {
    player.maxResolution = chosen;
  }, [player, chosen]);

  useEventListener(player, "sourceLoad", ({ availableVideoTracks, availableAudioTracks }) => {
    if (!overHls) return;
    tell(availableAudioTracks.length > 0 ? "hls-with-sound" : "hls-without-sound");
    setRead({ session, qualities: qualitiesOf(availableVideoTracks.map(({ size }) => size)) });
    setMade(null);
  });

  const hasQualities = atLive && !realtime;
  const single =
    hasQualities && playback.hasLowerQualities && read !== null && read.qualities.length < 2;
  // A picture that stands still for want of a smaller one asks again. One that runs is not stopped.
  const standsStill = waiting && !paused && single && read.session === session;
  useEffect(() => {
    if (!standsStill) return;
    const timer = setTimeout(() => setAttempt((value) => value + 1), STILL_ALONE_MS);
    return () => clearTimeout(timer);
  }, [standsStill]);

  const notReady = single && !made;
  const looksFor = notReady && sheet === "settings";
  useEffect(() => {
    if (!looksFor) return;
    const abort = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = async () => {
      const url = mediaUrl(latest.current.playback.hlsUrl);
      const now = url ? await readQualities(url, abort.signal).catch(() => []) : [];
      if (abort.signal.aborted) return;
      if (now.length > 1) setMade(now);
      else timer = setTimeout(look, LOOK_AGAIN_MS);
    };
    void look();
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [looksFor]);

  const offered = (hasQualities && (made ?? read?.qualities)) || [];
  const nameOf = (quality: Quality) => `${sideOf(quality)}p`;
  const choose = (quality: Quality | null) => {
    if ((quality && sideOf(quality)) === (chosen && sideOf(chosen))) return;
    setChosen(quality);
    // A new session has the qualities that were made after this one opened, and begins at the live edge.
    // ExoPlayer needs one for every choice: a new limit stops it for a moment, it goes on from where it was
    // and hardly catches up, further behind each time; and in a quality it had within the last half minute
    // it asks for a part that is gone, and stands still for seconds. AVPlayer changes over while it plays.
    if (made || Platform.OS === "android") setAttempt((value) => value + 1);
  };

  // How far behind live the picture is, once a second.
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      if (shown === "webrtc" || opening.current) return;
      if (rewindFromMs !== null) {
        const shown = player.currentLiveTimestamp ?? rewindFromMs + player.currentTime * 1000;
        setOffset(Math.max(0, (Date.now() - shown) / 1000));
      } else setOffset(player.currentOffsetFromLive ?? null);
    }, 1000);
    return () => clearInterval(timer);
  }, [player, rewindFromMs, shown]);

  useImperativeHandle(handle, () => ({
    offsetSeconds: () =>
      Math.max(0, (Date.now() - startedAtMs) / 1000 - (realtimeNow.current ? 0 : (offset ?? 0))),
  }));

  /** The stream, or its recording from a moment on, opened anew. */
  const goTo = (fromMs: number | null) => {
    tell("open");
    setRewindFromMs(fromMs);
  };
  const openAgain = () => {
    tell("open");
    setOffset(null);
    setAttempt((value) => value + 1);
  };
  /** The live picture broke: the stream is read again, and opened later and later while it fails. */
  const again = (open: () => void) => {
    setStalled(true);
    latest.current.onSessionLost();
    clearTimeout(retry.current);
    retry.current = setTimeout(open, retryDelay(failures.current));
    failures.current += 1;
  };
  const toLive = () => {
    setPaused(false);
    if (atLive) openAgain();
    else goTo(null);
  };
  const rewindTo = (secondsBehind: number) => {
    setPaused(false);
    if (secondsBehind >= LIVE_EDGE_SECONDS)
      goTo(Math.max(startedAtMs, Date.now() - secondsBehind * 1000));
    else if (!atLive) goTo(null);
  };
  const settle = useDebouncedCallback((secondsBehind: number) => {
    setDragging(null);
    rewindTo(secondsBehind);
  }, SETTLE_MS);
  const toggle = () => {
    if (!paused) {
      setPaused(true);
      player.pause();
    } else if (atLive) toLive();
    else {
      setPaused(false);
      player.play();
    }
  };

  useEffect(() => () => clearTimeout(retry.current), []);

  useEffect(() => {
    if (!full || overWebrtc) return;
    setFull(false);
    onFullScreen(true);
    void view.current?.enterFullscreen();
  }, [full, overWebrtc, onFullScreen]);
  const fullScreenLeft = () => {
    onFullScreen(false);
    if (wasRealtime.current) tell("webrtc-wanted");
    // Its own pause button, or the app was left from it.
    else if (!player.playing) setPaused(true);
    wasRealtime.current = false;
  };

  /** What HLS still says of itself on its way out is not about the picture that plays now. */
  const isHls = () => !atLive || (overHls && !realtimeNow.current);
  /** The device's player has a picture. It draws its first a moment before it says that it is ready. */
  const pictured = () => {
    if (!isHls()) return;
    failures.current = 0;
    opening.current = false;
    setStalled(false);
    if (atLive) tell("hls-picture");
  };
  useEventListener(player, "statusChange", ({ status }) => {
    setEnded(status === "idle");
    if (!isHls()) return;
    if (status === "readyToPlay") pictured();
    else if (status === "loading") {
      setStalled(true);
    } else if (status === "error") {
      if (!atLive) goTo(null);
      else
        again(() => {
          tell("hls-lost");
          setHlsAttempt((value) => value + 1);
        });
    }
  });
  // The recording was asked for up to the moment the viewer went back: its end is live again.
  useEventListener(player, "playToEnd", () => {
    if (!atLive) goTo(null);
  });

  const behind = !atLive || (offset !== null && offset >= LIVE_EDGE_SECONDS);
  const hasRecording = Boolean(playback.dvrUrl);
  const recorded = hasRecording
    ? Math.max(0, Math.min(playback.dvrWindowSeconds, Math.floor((now - startedAtMs) / 1000)))
    : 0;
  const canRewind = recorded >= REWIND_FROM_SECONDS;
  const rewindRange = Math.max(recorded, REWIND_FROM_SECONDS);
  const secondsBehind = Math.min(recorded, dragging ?? Math.round(offset ?? 0));
  const behindText = t("player.behind", { clock: durationClock(secondsBehind) });

  return (
    <VideoStage testID="live-player">
      {/* Beneath the picture of HLS, which covers it until it has one of its own. */}
      {overWebrtc && !paused && (
        <RealtimePicture
          key={attempt}
          playback={playback}
          secret={secret}
          heard={shown === "webrtc" && ended && heard}
          covered={shown === "hls"}
          mayShow={webrtcMayShow(ways)}
          onStage={shown === "webrtc"}
          onConnected={() => tell("webrtc-connected")}
          onMute={() => {
            if (latest.current.playback.hlsUrl) tell("webrtc-mute");
          }}
          onPicture={() => {
            failures.current = 0;
            clearTimeout(retry.current);
            realtimeNow.current = true;
            setStalled(false);
            setOffset(0);
            tell("webrtc-picture");
          }}
          onUnfit={() => tell("webrtc-over")}
          onLost={() => again(openAgain)}
        />
      )}
      {(!atLive || overHls) && (
        <VideoView
          ref={view}
          player={player}
          surfaceType={surface}
          onFirstFrameRender={pictured}
          style={{ flex: 1 }}
          contentFit="contain"
          nativeControls={false}
          fullscreenOptions={{ enable: true }}
          onFullscreenExit={fullScreenLeft}
        />
      )}
      {(waiting || (paused && shown === "webrtc")) && (
        <View className="absolute inset-0 items-center justify-center">
          {poster && (
            <Image
              source={poster}
              style={{ position: "absolute", inset: 0, opacity: 0.4 }}
              contentFit="cover"
            />
          )}
          {!paused && <ActivityIndicator testID="live-waiting" color="#ffffff" />}
        </View>
      )}
      <View className="absolute top-2 right-2 flex-row items-center gap-1.5">
        <Text
          testID="live-latency"
          numberOfLines={1}
          className="rounded-full bg-black/55 px-2 py-1 text-[11px] font-bold text-white"
        >
          {!atLive || dragging !== null
            ? behindText
            : offset === null || waiting
              ? t("player.latencyUnknown")
              : offset < 1.5
                ? t("player.latencyRealtime")
                : t("player.latencySeconds", { count: Math.round(offset) })}
        </Text>
        <Pressable
          testID="live-edge"
          accessibilityRole={behind ? "button" : "text"}
          disabled={!behind}
          onPress={toLive}
          hitSlop={8}
          className={`h-8 flex-row items-center gap-1.5 rounded-full px-3 ${behind ? "bg-white" : "bg-live"}`}
        >
          <Radio size={14} color={INK_ON_BRIGHT} />
          <SteadyText
            single
            others={[t("player.live"), t("player.jumpToLive")]}
            className="text-xs font-black"
            style={{ color: INK_ON_BRIGHT }}
          >
            {t(behind ? "player.jumpToLive" : "player.live")}
          </SteadyText>
        </Pressable>
      </View>
      <View className="absolute inset-x-0 bottom-0 bg-black/55 px-2 py-1">
        {hasRecording && (
          <Slider
            testID="live-rewind"
            bare
            label={t("player.rewindSlider")}
            valueText={secondsBehind < LIVE_EDGE_SECONDS ? t("player.live") : behindText}
            min={0}
            max={rewindRange}
            value={canRewind ? recorded - secondsBehind : rewindRange}
            disabled={!canRewind}
            onChange={(value) => {
              setDragging(recorded - value);
              settle(recorded - value);
            }}
          />
        )}
        <View className="flex-row items-center gap-1">
          <IconButton
            testID="live-pause"
            look="glass"
            label={t(paused ? "player.play" : "player.pause")}
            icon={paused ? <Play size={18} color="#ffffff" /> : <Pause size={18} color="#ffffff" />}
            onPress={toggle}
          />
          <IconButton
            testID="live-sound"
            look="glass"
            label={t(muted ? "player.soundOn" : "player.soundOff")}
            icon={
              muted ? <VolumeX size={18} color="#ffffff" /> : <Volume2 size={18} color="#ffffff" />
            }
            onPress={() => setMuted(!muted)}
          />
          {hasRecording && (
            <IconButton
              testID="live-back10"
              disabled={!canRewind}
              look="glass"
              label={t("player.back10")}
              icon={<Rewind size={18} color="#ffffff" />}
              onPress={() => rewindTo(Math.min(recorded, (offset ?? 0) + 10))}
            />
          )}
          <View className="flex-1" />
          {(offered.length > 1 || notReady || (atLive && canBeRealtime)) && (
            <IconButton
              testID="live-settings"
              look="glass"
              label={videoText("player.settings")}
              icon={<Settings size={18} color="#ffffff" />}
              onPress={() => setSheet("settings")}
            />
          )}
          <IconButton
            testID="live-fullscreen"
            look="glass"
            label={t("player.fullscreen")}
            icon={<Maximize size={18} color="#ffffff" />}
            onPress={() => {
              // Full screen is the device's own player, which has no WebRTC: the stream goes on in it over HLS.
              wasRealtime.current = overWebrtc;
              if (overWebrtc) tell("webrtc-over");
              setFull(true);
            }}
          />
        </View>
      </View>
      <ActionSheet
        visible={sheet === "settings"}
        title={videoText("player.settings")}
        actions={[
          ...(offered.length > 1 || notReady
            ? [
                {
                  key: "quality",
                  label: `${videoText("player.quality")}: ${
                    notReady
                      ? videoText("player.notReady")
                      : chosen
                        ? nameOf(chosen)
                        : videoText("player.auto")
                  }`,
                  disabled: notReady,
                  onPress: () => setSheet("quality"),
                },
              ]
            : []),
          ...(atLive && canBeRealtime
            ? [
                {
                  key: "low-latency",
                  label: t("player.lowLatency"),
                  checked: realtime,
                  onPress: () => {
                    setPaused(false);
                    tell(realtime ? "webrtc-over" : "webrtc-wanted");
                  },
                },
              ]
            : []),
        ]}
        onClose={() => setSheet(null)}
      />
      <ActionSheet
        visible={sheet === "quality"}
        title={videoText("player.quality")}
        actions={[null, ...offered].map((quality) => ({
          key: quality ? nameOf(quality) : "auto",
          label: quality ? nameOf(quality) : videoText("player.auto"),
          checked: (quality && sideOf(quality)) === (chosen && sideOf(chosen)),
          onPress: () => choose(quality),
        }))}
        onClose={() => setSheet(null)}
      />
    </VideoStage>
  );
}
