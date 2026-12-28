import { RTCView } from "@livekit/react-native-webrtc";
import type { live } from "@tokuly/api";
import { asPlayer } from "@tokuly/core/live";
import { keepsUp, type Received, receivedOf, WATCHED_SECONDS } from "@tokuly/webrtc/keeps-up";
import { type MediaSession, watchOverWhep } from "@tokuly/webrtc/session";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { mediaUrl } from "#/lib/config";
import { closeListening, openListening } from "#/lib/livekit";

const NAME = "live-watch";

/** The phone's `MediaStream`, which `RTCView` draws by its address. */
type PhoneStream = MediaStream & { toURL(): string };

/**
 * The picture of a stream with next to no delay: WebRTC (WHEP), as the web's player has it. It has
 * the stream's own quality alone, needs a way through the network and the phone's voice, which a
 * call or a room may hold. Where one of these is missing it says `onUnfit`, and the player goes on
 * over HLS; `onLost` is a session that stood and broke.
 */
export function RealtimePicture({
  playback,
  secret,
  muted,
  onPlaying,
  onUnfit,
  onLost,
}: {
  playback: live.Playback;
  secret: string;
  muted: boolean;
  onPlaying(): void;
  onUnfit(): void;
  onLost(): void;
}) {
  const latest = useRef({ playback, onPlaying, onUnfit, onLost });
  latest.current = { playback, onPlaying, onUnfit, onLost };
  const [picture, setPicture] = useState<{ media: PhoneStream; tracks: number } | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    const { whepUrl, token } = latest.current.playback;
    let session: MediaSession | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    const unfit = () => {
      if (!abort.signal.aborted) latest.current.onUnfit();
    };
    const voice = { name: NAME, letGo: unfit };
    const open = async () => {
      if (!(await openListening(voice))) return unfit();
      if (abort.signal.aborted) return;
      let tracks = 0;
      const opened = await watchOverWhep(
        asPlayer(mediaUrl(whepUrl) ?? "", secret),
        token,
        (media) => {
          tracks += 1;
          setPicture({ media: media as PhoneStream, tracks });
        },
        abort.signal,
      );
      if (abort.signal.aborted) return opened.close();
      session = opened;
      latest.current.onPlaying();
      const { connection } = opened;
      connection.addEventListener("connectionstatechange", () => {
        const state = connection.connectionState;
        const broken = state === "failed" || state === "closed" || state === "disconnected";
        if (broken && !abort.signal.aborted) latest.current.onLost();
      });
      let looks: Received[] = [];
      timer = setInterval(async () => {
        // A phone that shows another app decodes nothing, however fast the connection.
        if (!latest.current.playback.hasLowerQualities || AppState.currentState !== "active") {
          looks = [];
          return;
        }
        const look = receivedOf(await connection.getStats());
        if (look) looks = [...looks, look].slice(-WATCHED_SECONDS);
        if (!keepsUp(looks)) unfit();
      }, 1000);
    };
    void open().catch(unfit);
    return () => {
      abort.abort();
      clearInterval(timer);
      session?.close();
      void closeListening(voice);
    };
  }, [secret]);

  useEffect(() => {
    for (const track of picture?.media.getAudioTracks() ?? []) track.enabled = !muted;
  }, [picture, muted]);

  return (
    picture && (
      <RTCView
        testID="live-realtime"
        streamURL={picture.media.toURL()}
        objectFit="contain"
        style={{ width: "100%", height: "100%" }}
      />
    )
  );
}
