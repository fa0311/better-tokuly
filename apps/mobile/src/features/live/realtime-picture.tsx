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

/** From the first picture that reached the view to one that is drawn: Android makes the surface for it only then. */
const DRAWN_MS = 250;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The phone's `MediaStream`, which `RTCView` draws by its address, and whose tracks have a volume. */
type PhoneStream = Omit<MediaStream, "getAudioTracks"> & {
  toURL(): string;
  getAudioTracks(): (MediaStreamTrack & { _setVolume(volume: number): void })[];
};

/**
 * The picture of a stream with next to no delay: WebRTC (WHEP), as the web's player has it. It has
 * the stream's own quality alone, needs a way through the network and the phone's voice, which a
 * call or a room may hold. Where one of these is missing it says `onUnfit`, and the player goes on
 * over HLS; `onLost` is a picture that was on the stage and broke. It draws nothing before `mayShow`,
 * and is silent until it is `heard`: the player may have a picture of HLS over it (`covered`).
 */
export function RealtimePicture({
  playback,
  secret,
  heard,
  covered,
  mayShow,
  onStage,
  onConnected,
  onMute,
  onPicture,
  onUnfit,
  onLost,
}: {
  playback: live.Playback;
  secret: string;
  heard: boolean;
  covered: boolean;
  mayShow: boolean;
  onStage: boolean;
  onConnected(): void;
  onMute(): void;
  onPicture(): void;
  onUnfit(): void;
  onLost(): void;
}) {
  const latest = useRef({
    playback,
    covered,
    onStage,
    onConnected,
    onMute,
    onPicture,
    onUnfit,
    onLost,
  });
  latest.current = {
    playback,
    covered,
    onStage,
    onConnected,
    onMute,
    onPicture,
    onUnfit,
    onLost,
  };
  const pictured = useRef(false);
  const gone = useRef(false);
  const [picture, setPicture] = useState<{ media: PhoneStream; tracks: number } | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    const { whepUrl, token } = latest.current.playback;
    let session: MediaSession | null = null;
    gone.current = false;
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
        {
          onMute: () => latest.current.onMute(),
          onTrack: (media) => {
            tracks += 1;
            setPicture({ media: media as unknown as PhoneStream, tracks });
          },
        },
        abort.signal,
      );
      if (abort.signal.aborted) return opened.close();
      session = opened;
      latest.current.onConnected();
      const { connection } = opened;
      connection.addEventListener("connectionstatechange", () => {
        const state = connection.connectionState;
        const broken = state === "failed" || state === "closed" || state === "disconnected";
        if (!broken || abort.signal.aborted) return;
        if (latest.current.onStage) latest.current.onLost();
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
    };
    void open().catch(unfit);
    return () => {
      gone.current = true;
      abort.abort();
      clearInterval(timer);
      session?.close();
      void closeListening(voice);
    };
  }, [secret]);

  // `openListening` has its tracks begin at no volume.
  useEffect(() => {
    for (const track of picture?.media.getAudioTracks() ?? []) track._setVolume(heard ? 1 : 0);
  }, [picture, heard]);

  /** The view has a picture to draw. Its size may change later on as well. */
  const arrived = async () => {
    if (pictured.current) return;
    if (latest.current.covered) await wait(DRAWN_MS);
    if (gone.current || pictured.current) return;
    pictured.current = true;
    latest.current.onPicture();
  };

  return (
    picture &&
    mayShow && (
      <View className="absolute inset-0">
        <RTCView
          testID="live-realtime"
          streamURL={picture.media.toURL()}
          objectFit="contain"
          onDimensionsChange={arrived}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
    )
  );
}
