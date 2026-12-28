import type { StageSource } from "@tokuly/core/live";
import {
  type CaptureProblem,
  canPublish,
  captureProblem,
  DEFAULT_DEVICE,
  type MediaSession,
  MediaSessionError,
  openCapture,
  publishOverWhip,
} from "@tokuly/webrtc";
import { useEffect, useRef, useState } from "react";
import { type CameraAccess, useCameraAccess } from "#/features/media";
import { permissionState } from "#/lib/permissions";
import { useHoldPage } from "#/lib/use-hold-page";
import { streamClient } from "../api";

/** What this browser has to show, and why it shows nothing. */
export interface Broadcast {
  source: StageSource;
  /** Another source; the one before lets go of its picture. */
  choose(source: StageSource): void;
  /** Whether the camera may open (`PermissionNote`); `allow` once the person said so. */
  access: CameraAccess;
  allow(): void;
  /** The picture and sound, only on this device until `send`. */
  media: MediaStream | null;
  problem: CaptureProblem | null;
  /** Asks for a screen (the browser wants a tap for it), or for the camera again. */
  ask(): void;
  /** A screen was asked for and is being chosen, or the camera is opening. */
  asked: boolean;
  devices: MediaDeviceInfo[];
  cameraId: string;
  setCameraId(id: string): void;
  microphoneId: string;
  setMicrophoneId(id: string): void;
  muted: boolean;
  setMuted(muted: boolean): void;
  sending: boolean;
  /** This page has sent a picture: what the server still receives may be what is left of it. */
  sentHere: boolean;
  /** Sends the picture to a stream of the caller; settles once the connection stands. */
  send(streamId: string, signal: AbortSignal): Promise<void>;
  stop(): void;
}

/**
 * This browser's camera or screen, and the connection that sends it to a stream (WHIP). The
 * picture opens as soon as it may and stays on this device; it leaves it in `send` alone. The
 * stream key is fetched at that moment and kept nowhere.
 */
export function useBroadcast({
  first,
  active,
  onLost,
}: {
  first: StageSource;
  /** Whether a picture of this device is wanted at all: not of a stream that is over. */
  active: boolean;
  /** The connection broke while it sent. */
  onLost(): void;
}): Broadcast {
  const supported = canPublish();
  const { access, allow, fail } = useCameraAccess();
  const [source, setSource] = useState<StageSource>(supported ? first : "encoder");
  const [cameraId, setCameraId] = useState(DEFAULT_DEVICE);
  const [microphoneId, setMicrophoneId] = useState(DEFAULT_DEVICE);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [media, setMedia] = useState<MediaStream | null>(null);
  const [problem, setProblem] = useState<CaptureProblem | null>(null);
  const [muted, setMuted] = useState(false);
  const [sending, setSending] = useState(false);
  useHoldPage(sending);
  const [sentHere, setSentHere] = useState(false);
  /** Taps that asked for a picture; a screen needs one, the camera only to try again. */
  const [asked, setAsked] = useState(0);
  const session = useRef<MediaSession | null>(null);
  const latest = useRef({ onLost, fail });
  useEffect(() => {
    latest.current = { onLost, fail };
  });

  const stop = () => {
    session.current?.close();
    session.current = null;
    setSending(false);
  };

  // The capture follows the chosen source and devices, and nothing else: opening it again stops
  // the tracks a running broadcast sends. Another tap (`asked`) opens it again.
  const wanted =
    active &&
    supported &&
    ((source === "camera" && access === "granted") || (source === "screen" && asked > 0));
  useEffect(() => {
    if (!wanted) return;
    let cancelled = false;
    let opened: MediaStream | null = null;
    const letGo = () => {
      for (const track of opened?.getTracks() ?? []) track.stop();
    };
    openCapture(source, cameraId, microphoneId)
      .then(async (stream) => {
        opened = stream;
        if (cancelled) return letGo();
        setMedia(stream);
        setProblem(null);
        // The browser's own "stop sharing", or a camera pulled out.
        stream.getVideoTracks()[0]?.addEventListener("ended", () => {
          if (cancelled) return;
          setMedia(null);
          if (source === "screen") setAsked(0);
          else setProblem("noDevice");
        });
        // Device names are only readable once access was granted.
        setDevices(await navigator.mediaDevices.enumerateDevices());
      })
      .catch(async (error: unknown) => {
        const why = captureProblem(error, source);
        const refused =
          source === "camera" &&
          why === "denied" &&
          (await permissionState("camera")) !== "granted";
        if (cancelled) return;
        setMedia(null);
        if (refused) latest.current.fail(error);
        else setProblem(why);
        if (source === "screen") setAsked(0);
      });
    return () => {
      cancelled = true;
      letGo();
      setMedia(null);
    };
  }, [wanted, source, cameraId, microphoneId, asked]);

  useEffect(() => {
    for (const track of media?.getAudioTracks() ?? []) track.enabled = !muted;
  }, [media, muted]);

  // Without a picture there is nothing left to send.
  useEffect(() => {
    if (media || !session.current) return;
    session.current.close();
    session.current = null;
    setSending(false);
    latest.current.onLost();
  }, [media]);

  // Leaving the page ends the broadcast from this browser.
  useEffect(() => () => session.current?.close(), []);

  return {
    source,
    choose: (next) => {
      setProblem(null);
      setAsked(0);
      setSource(next);
    },
    access,
    allow,
    media,
    problem,
    ask: () => {
      setProblem(null);
      setAsked((value) => value + 1);
    },
    asked: asked > 0,
    devices,
    cameraId,
    setCameraId,
    microphoneId,
    setMicrophoneId,
    muted,
    setMuted,
    sending,
    sentHere,
    send: async (streamId, signal) => {
      if (!media) throw new MediaSessionError(0);
      const { ingest } = await streamClient().getIngestInfo({ streamId }, { signal });
      if (!ingest) throw new MediaSessionError(0);
      const opened = await publishOverWhip(ingest.whipUrl, ingest.whipBearerToken, media, signal);
      if (signal.aborted) {
        opened.close();
        signal.throwIfAborted();
      }
      session.current = opened;
      setSending(true);
      setSentHere(true);
      opened.connection.addEventListener("connectionstatechange", () => {
        const state = opened.connection.connectionState;
        if (session.current !== opened || (state !== "failed" && state !== "closed")) return;
        stop();
        latest.current.onLost();
      });
    },
    stop,
  };
}
