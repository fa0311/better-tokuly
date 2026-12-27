import type { live } from "@tokuly/api";
import { asPlayer } from "@tokuly/core/live";
import { useEventListener } from "expo";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import { Radio, Settings, Volume2, VolumeX } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Platform, Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { SteadyText } from "#/components/steady-text";
import { VideoStage } from "#/components/video-stage";
import { mediaUrl } from "#/lib/config";
import { type Quality, qualitiesOf, readQualities, sideOf } from "./qualities";

/** How long to wait before opening the media again after the n-th failure in a row. */
export function retryDelay(failures: number): number {
  return Math.min(15_000, 1000 * 2 ** failures);
}

/** How long a stream in one quality may stand still before its qualities are read again. */
const STILL_ALONE_MS = 6000;
/** How often the qualities are read again while a viewer who looks for them has the sheet open. */
const LOOK_AGAIN_MS = 4000;

/** A picture this many seconds behind is no longer live, as on the web. */
const LIVE_EDGE_SECONDS = 4;
/** How far behind the live edge a low-latency stream aims to play (iOS honours it). */
const LOW_LATENCY_OFFSET_SECONDS = 2;

/**
 * The picture of a stream that is on air, as Low-Latency HLS: the media
 * server's `hls_url`, which AVPlayer (iOS) and ExoPlayer (Android) play
 * natively, partial segments included. (The phone app has no WebRTC stack,
 * so WHEP is the web's.)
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
 * picture is live becomes the way back to it, a new session at the live edge.
 */
export function LivePlayer({
  playback,
  lowLatency,
  poster,
  muted: startMuted = false,
  onSessionLost,
}: {
  playback: live.Playback;
  lowLatency: boolean;
  poster?: string;
  /** Starts without sound (the streamer's own monitor, which would echo). */
  muted?: boolean;
  onSessionLost(): void;
}) {
  const { t } = useTranslation("live");
  const { t: videoText } = useTranslation("video");
  // The newest URLs and callback, read when a session opens (not a reason to open one).
  const latest = useRef({ playback, onSessionLost });
  latest.current = { playback, onSessionLost };
  const [attempt, setAttempt] = useState(0);
  /** Sent with every session this player opens: each takes the place of the one before in the viewer count. */
  const [secret] = useState(randomUUID);
  const failures = useRef(0);
  const retry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [muted, setMuted] = useState(startMuted);
  const [waiting, setWaiting] = useState(true);
  /** Seconds behind the live edge; `null` until the session that opened last plays. */
  const [offset, setOffset] = useState<number | null>(null);
  const opening = useRef(true);
  /** The qualities of the session that opened last; `null` until its playlist was read. */
  const [read, setRead] = useState<{ attempt: number; qualities: Quality[] } | null>(null);
  /** The qualities the server has made since: the next session has them. */
  const [made, setMade] = useState<Quality[] | null>(null);
  /** The most the viewer wants; `null`: automatic. */
  const [chosen, setChosen] = useState<Quality | null>(null);
  const [sheet, setSheet] = useState<"settings" | "quality" | null>(null);

  const player = useVideoPlayer(null, (created) => {
    created.staysActiveInBackground = false;
  });

  // `attempt` is what opens a new session.
  useEffect(() => {
    const uri = mediaUrl(asPlayer(latest.current.playback.hlsUrl, secret));
    if (!uri) return;
    // It is what a retry that still waits would open.
    clearTimeout(retry.current);
    setWaiting(true);
    opening.current = true;
    setOffset(null);
    void player.replaceAsync({ uri, contentType: "hls" }).then(() => {
      if (lowLatency) player.targetOffsetFromLive = LOW_LATENCY_OFFSET_SECONDS;
      player.play();
    });
  }, [player, attempt, lowLatency, secret]);

  useEffect(() => {
    player.muted = muted;
  }, [player, muted]);

  useEffect(() => {
    player.maxResolution = chosen;
  }, [player, chosen]);

  useEventListener(player, "sourceLoad", ({ availableVideoTracks }) => {
    setRead({ attempt, qualities: qualitiesOf(availableVideoTracks.map(({ size }) => size)) });
    setMade(null);
  });

  const single = playback.hasLowerQualities && read !== null && read.qualities.length < 2;
  // A picture that stands still for want of a smaller one asks again. One that runs is not stopped.
  const alone = waiting && single && read.attempt === attempt;
  useEffect(() => {
    if (!alone) return;
    const timer = setTimeout(() => setAttempt((value) => value + 1), STILL_ALONE_MS);
    return () => clearTimeout(timer);
  }, [alone]);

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

  const offered = made ?? read?.qualities ?? [];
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
      if (!opening.current) setOffset(player.currentOffsetFromLive ?? null);
    }, 1000);
    return () => clearInterval(timer);
  }, [player]);

  useEffect(() => () => clearTimeout(retry.current), []);

  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "readyToPlay") {
      failures.current = 0;
      opening.current = false;
      setWaiting(false);
    } else if (status === "loading") {
      setWaiting(true);
    } else if (status === "error") {
      setWaiting(true);
      latest.current.onSessionLost();
      clearTimeout(retry.current);
      retry.current = setTimeout(
        () => setAttempt((value) => value + 1),
        retryDelay(failures.current),
      );
      failures.current += 1;
    }
  });

  const behind = offset !== null && offset >= LIVE_EDGE_SECONDS;
  const edgeColor = behind ? "#17122b" : "#ffffff";

  return (
    <VideoStage testID="live-player">
      <VideoView player={player} style={{ flex: 1 }} contentFit="contain" nativeControls={false} />
      {waiting && (
        <View className="absolute inset-0 items-center justify-center">
          {poster && (
            <Image
              source={poster}
              style={{ position: "absolute", inset: 0, opacity: 0.4 }}
              contentFit="cover"
            />
          )}
          <ActivityIndicator color="#ffffff" />
        </View>
      )}
      <Pressable
        testID="live-edge"
        accessibilityRole={behind ? "button" : "text"}
        disabled={!behind}
        onPress={() => setAttempt((value) => value + 1)}
        hitSlop={8}
        className={`absolute bottom-2 left-2 h-8 flex-row items-center gap-1.5 rounded-full px-3 ${behind ? "bg-white" : "bg-live"}`}
      >
        <Radio size={14} color={edgeColor} />
        <SteadyText
          single
          others={[t("player.live"), t("player.jumpToLive")]}
          className="text-xs font-black"
          style={{ color: edgeColor }}
        >
          {t(behind ? "player.jumpToLive" : "player.live")}
        </SteadyText>
      </Pressable>
      <View className="absolute right-2 bottom-2 flex-row items-center gap-2">
        {offset !== null && !waiting && (
          <Text
            testID="live-latency"
            className="rounded-full bg-black/55 px-2 py-1 text-[11px] font-bold text-white"
          >
            {offset < 1.5
              ? t("player.latencyRealtime")
              : t("player.latencySeconds", { count: Math.round(offset) })}
          </Text>
        )}
        {(offered.length > 1 || notReady) && (
          <Pressable
            testID="live-settings"
            accessibilityRole="button"
            accessibilityLabel={videoText("player.settings")}
            onPress={() => setSheet("settings")}
            hitSlop={6}
            className="rounded-full bg-black/55 p-2"
          >
            <Settings size={18} color="#ffffff" />
          </Pressable>
        )}
        <Pressable
          testID="live-sound"
          accessibilityRole="button"
          accessibilityLabel={t(muted ? "player.soundOn" : "player.soundOff")}
          onPress={() => setMuted(!muted)}
          hitSlop={6}
          className="rounded-full bg-black/55 p-2"
        >
          {muted ? <VolumeX size={18} color="#ffffff" /> : <Volume2 size={18} color="#ffffff" />}
        </Pressable>
      </View>
      <ActionSheet
        visible={sheet === "settings"}
        title={videoText("player.settings")}
        actions={[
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
