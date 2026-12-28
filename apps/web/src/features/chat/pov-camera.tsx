import { useQueryClient } from "@tanstack/react-query";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { ImagePlus, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Tabs } from "#/components/ui/tabs";
import {
  CameraPermission,
  openCamera,
  ShutterButton,
  SwitchCameraButton,
  stopStream,
  useCameraAccess,
  useFilePicker,
} from "#/features/media";
import { cn } from "#/lib/cn";
import { JPEG_QUALITY, RECORDING_BITRATE } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { describeFile, type OutgoingFile, releaseFiles } from "./attachments";
import { useConversationContext } from "./conversation-context";
import { send } from "./outbox";
import { extensionOf, recordingType } from "./recorder";
import { playTime } from "./text";

/** A POV answer holds at most this many photos and videos. */
const MAX_SHOTS = 4;
/** A POV video is a glimpse, not a film. */
const MAX_VIDEO_SECONDS = 15;

/**
 * Answers a POV request with the camera: a photo or a short video taken on
 * the spot. Where the camera cannot be used (no permission, no camera) the
 * device's own camera or file picker stands in.
 */
export function PovCamera({
  open,
  onClose,
  requestId,
  onSent,
}: {
  open: boolean;
  onClose(): void;
  requestId: string;
  onSent(): void;
}) {
  const { t } = useTranslation("chat");
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t("pov.cameraTitle")}
      description={t("pov.cameraLead")}
    >
      {open && (
        <Camera
          requestId={requestId}
          onDone={() => {
            onClose();
            onSent();
          }}
        />
      )}
    </Dialog>
  );
}

function Camera({ requestId, onDone }: { requestId: string; onDone(): void }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const preview = useRef<HTMLVideoElement>(null);
  const { access, allow, fail } = useCameraAccess();
  const fallback = useFilePicker({
    accept: "image/*,video/*",
    capture: "environment",
    multiple: true,
    onPick: (files) => void choose(files),
    testId: "pov-file-input",
  });
  const recorder = useRef<MediaRecorder | null>(null);
  const kept = useRef(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  /** The preview shows a picture: before that there is nothing to take. */
  const [live, setLive] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [mode, setMode] = useState<"photo" | "video">("photo");
  const [recordingSince, setRecordingSince] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [shots, setShots] = useState<OutgoingFile[]>([]);
  const [caption, setCaption] = useState("");
  const full = shots.length >= MAX_SHOTS;

  // The camera runs while the dialog is open, once the browser allows it (after our explanation
  // where it has not yet), and is let go with it.
  useEffect(() => {
    if (access !== "granted") return;
    let cancelled = false;
    let current: MediaStream | null = null;
    openCamera(facing, { audio: true }).then(
      (opened) => {
        current = opened;
        if (cancelled) return stopStream(opened);
        setStream(opened);
        if (preview.current) preview.current.srcObject = opened;
      },
      (error) => !cancelled && fail(error),
    );
    return () => {
      cancelled = true;
      stopStream(current);
      setStream(null);
      setLive(false);
    };
  }, [facing, access]);

  // Shots that were not sent are released when the dialog closes.
  const shotsRef = useRef(shots);
  useEffect(() => {
    shotsRef.current = shots;
  }, [shots]);
  useEffect(
    () => () => {
      if (!kept.current) releaseFiles(shotsRef.current);
    },
    [],
  );

  useEffect(() => {
    if (recordingSince === null) return;
    const timer = setInterval(() => {
      const seconds = (Date.now() - recordingSince) / 1000;
      setElapsed(seconds);
      if (seconds >= MAX_VIDEO_SECONDS) recorder.current?.stop();
    }, 200);
    return () => clearInterval(timer);
  }, [recordingSince]);

  const add = async (file: Blob, name: string, kind?: "image" | "video") => {
    const described = await describeFile(file, { name, kind });
    setShots((current) => (current.length >= MAX_SHOTS ? current : [...current, described]));
  };

  const takePhoto = () => {
    const video = preview.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => blob && void add(blob, `pov-${Date.now()}.jpg`, "image"),
      "image/jpeg",
      JPEG_QUALITY,
    );
  };

  const startVideo = () => {
    if (!stream) return;
    const type = recordingType("video");
    const chunks: Blob[] = [];
    const session = new MediaRecorder(stream, {
      ...(type ? { mimeType: type } : {}),
      videoBitsPerSecond: RECORDING_BITRATE,
    });
    session.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
    session.onstop = () => {
      recorder.current = null;
      setRecordingSince(null);
      setElapsed(0);
      const recorded = session.mimeType || type || "video/webm";
      if (chunks.length > 0)
        void add(
          new Blob(chunks, { type: recorded }),
          `pov-${Date.now()}.${extensionOf(recorded)}`,
          "video",
        );
    };
    recorder.current = session;
    session.start(250);
    setRecordingSince(Date.now());
  };

  const choose = async (files: File[]) => {
    for (const file of files.slice(0, MAX_SHOTS - shots.length)) {
      if (!/^(image|video)\//.test(file.type)) {
        say(CHAT_ANSWERS, "pov.onlyMedia");
        continue;
      }
      await add(file, file.name);
    }
  };

  const submit = () => {
    if (shots.length === 0) return;
    kept.current = true;
    send(queryClient, conversation.id, {
      text: caption.trim(),
      files: shots,
      povRequestId: requestId,
    });
    onDone();
  };

  const recording = recordingSince !== null;
  return (
    <div className="flex flex-col gap-3">
      {access !== "granted" ? (
        access === "checking" ? null : (
          <CameraPermission
            access={access}
            onAllow={allow}
            microphone
            className="rounded-card bg-surface-2"
            alternatives={
              access !== "ask" && (
                <Button
                  variant="secondary"
                  icon={<ImagePlus className="size-4" />}
                  disabled={full}
                  onClick={fallback.open}
                >
                  {t("pov.openCamera")}
                </Button>
              )
            }
          />
        )
      ) : (
        <>
          <div className="relative overflow-hidden rounded-card bg-black">
            <video
              ref={preview}
              autoPlay
              muted
              playsInline
              onPlaying={() => setLive(true)}
              className={cn(
                "aspect-square w-full object-cover sm:aspect-[4/3]",
                facing === "user" && "-scale-x-100",
              )}
              data-testid="pov-preview"
            />
            {recording && (
              <span className="absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-live px-3 py-1 text-xs font-black text-white tabular-nums">
                <span className="size-2 animate-pulse rounded-full bg-white" />
                {playTime(elapsed)} / {playTime(MAX_VIDEO_SECONDS)}
              </span>
            )}
            <SwitchCameraButton
              disabled={recording}
              onPress={() => setFacing((current) => (current === "user" ? "environment" : "user"))}
              className="absolute top-3 right-3"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Tabs<"photo" | "video">
              value={mode}
              onChange={(next) => !recording && setMode(next)}
              items={[
                { value: "photo", label: t("pov.photo") },
                { value: "video", label: t("pov.video") },
              ]}
            />
            <ShutterButton
              mode={mode}
              recording={recording}
              disabled={!stream || !live || (full && !recording)}
              label={
                mode === "photo" ? t("pov.shoot") : recording ? t("pov.stop") : t("pov.record")
              }
              onPress={() =>
                mode === "photo" ? takePhoto() : recording ? recorder.current?.stop() : startVideo()
              }
            />
            <button
              type="button"
              disabled={full || recording}
              onClick={fallback.open}
              className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-surface-2 disabled:opacity-40"
              aria-label={t("pov.pick")}
            >
              <ImagePlus className="size-5" />
            </button>
          </div>
        </>
      )}

      {fallback.node}

      {shots.length > 0 && (
        <>
          <ul className="flex gap-2" aria-label={t("pov.shots")}>
            {shots.map((shot) => (
              <li
                key={shot.id}
                className="relative size-20 overflow-hidden rounded-2xl bg-surface-3"
              >
                {shot.kind === "video" ? (
                  <video
                    src={`${shot.previewUrl}#t=0.1`}
                    muted
                    playsInline
                    preload="metadata"
                    className="size-full object-cover"
                  />
                ) : (
                  <img src={shot.previewUrl} alt="" className="size-full object-cover" />
                )}
                <button
                  type="button"
                  aria-label={t("actions.remove")}
                  onClick={() => {
                    releaseFiles([shot]);
                    setShots((current) => current.filter((candidate) => candidate.id !== shot.id));
                  }}
                  className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <input
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder={t("pov.caption")}
            aria-label={t("pov.caption")}
            maxLength={500}
            className="h-11 rounded-control border-2 border-line bg-surface px-4 text-[15px] outline-none placeholder:text-ink-faint focus:border-brand"
          />
        </>
      )}
      <Button
        block
        variant="lime"
        disabled={shots.length === 0 || recording}
        icon={<Send className="size-4" />}
        onClick={submit}
      >
        {t("pov.send")}
      </Button>
    </div>
  );
}
