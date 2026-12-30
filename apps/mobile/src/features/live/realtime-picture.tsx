import { RTCView } from "@livekit/react-native-webrtc";
import type { live } from "@tokuly/api";
import { asPlayer } from "@tokuly/core/live";
import { keepsUp, type Received, receivedOf, WATCHED_SECONDS } from "@tokuly/webrtc/keeps-up";
import { type MediaSession, watchOverWhep } from "@tokuly/webrtc/session";
import { useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import { mediaUrl } from "#/lib/config";
import { closeListening, openListening } from "#/lib/livekit";

const NAME = "live-watch";

/** How often a new session is asked for its first picture. */
const LOOK_MS = 100;
/** From the first picture that arrived to one that is drawn: Android makes the surface for it only then. */
const DRAWN_MS = 250;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The phone's `MediaStream`, which `RTCView` draws by its address. */
type PhoneStream = MediaStream & { toURL(): string };

/**
 * The picture of a stream with next to no delay: WebRTC (WHEP), as the web's player has it. It has
 * the stream's own quality alone, needs a way through the network and the phone's voice, which a
 * call or a room may hold. Where one of these is missing it says `onUnfit`, and the player goes on
 * over HLS; `onLost` is a picture that was there and broke. It has no sound before `onPicture`:
 * until then the player may have a picture of HLS over it (`covered`).
 */
export function RealtimePicture({
  playback,
  secret,
  muted,
  covered,
  onPicture,
  onUnfit,
  onLost,
}: {
  playback: live.Playback;
  secret: string;
  muted: boolean;
  covered: boolean;
  onPicture(): void;
  onUnfit(): void;
  onLost(): void;
}) {
  const latest = useRef({ playback, covered, onPicture, onUnfit, onLost });
  latest.current = { playback, covered, onPicture, onUnfit, onLost };
  const [onStage, setOnStage] = useState(false);
  const [picture, setPicture] = useState<{ media: PhoneStream; tracks: number } | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    const { whepUrl, token } = latest.current.playback;
    let session: MediaSession | null = null;
    let pictured = false;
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
      const { connection } = opened;
      connection.addEventListener("connectionstatechange", () => {
        const state = connection.connectionState;
        const broken = state === "failed" || state === "closed" || state === "disconnected";
        if (!broken || abort.signal.aborted) return;
        if (pictured) latest.current.onLost();
        else unfit();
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
      while (!receivedOf(await connection.getStats())?.framesDecoded) {
        await wait(LOOK_MS);
        if (abort.signal.aborted) return;
      }
      if (latest.current.covered) await wait(DRAWN_MS);
      if (abort.signal.aborted) return;
      pictured = true;
      setOnStage(true);
      latest.current.onPicture();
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
    for (const track of picture?.media.getAudioTracks() ?? []) track.enabled = onStage && !muted;
  }, [picture, muted, onStage]);

  return (
    picture && (
      <View className="absolute inset-0">
        <RTCView
          testID="live-realtime"
          streamURL={picture.media.toURL()}
          objectFit="contain"
          style={{ width: "100%", height: "100%" }}
        />
      </View>
    )
  );
}
