import { hasPictures, type VoiceSession } from "@tokuly/core/voice";
import {
  Check,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  SwitchCamera,
  Video,
  VideoOff,
  Volume2,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "#/components/ui/button";
import { Menu } from "#/components/ui/menu";
import { PlainButton, type PlainButtonProps } from "#/components/ui/plain-button";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import {
  canShareScreen,
  chooseCamera,
  DevicesDialog,
  flipCamera,
  turnsCameras,
  unblockAudio,
  useCamera,
  voice,
} from ".";

/** A round button of the bar. `off`: what it is for is turned off, and it stands out for that. */
export function VoiceButton({
  label,
  off,
  danger,
  className,
  ...button
}: { label: string; off?: boolean; danger?: boolean } & PlainButtonProps) {
  return (
    <PlainButton
      aria-label={label}
      title={label}
      className={cn(
        "pressable grid size-12 shrink-0 place-items-center rounded-full border-2 border-white/20 text-white disabled:opacity-50 aria-disabled:opacity-50 sm:size-14 [&>svg]:size-6",
        danger
          ? "border-transparent bg-danger text-[#17122b]"
          : off
            ? "border-transparent bg-white text-[#17122b]"
            : "bg-white/15",
        className,
      )}
      {...button}
    />
  );
}

/**
 * The foot of every voice screen: the microphone, where the sound comes out, the camera and the shared
 * screen where the room has them, then what only this room has, and the way out at the other end. Each
 * keeps its place from one kind of room to the next.
 */
export function VoiceBar({
  active,
  instead,
  children,
  question,
  above,
  layer,
  leaving,
  onLeave = () => void voice.leave(),
}: {
  active: VoiceSession;
  /** In the microphone's place for who does not talk here: the way to ask for it. */
  instead?: ReactNode;
  /** Buttons only this room has. */
  children?: ReactNode;
  /** Asked of the person, over all of it: what floats over the bar stands over this too. */
  question?: ReactNode;
  /** A row over the buttons that belongs to the room. */
  above?: ReactNode;
  /** The layer of what the buttons open, where the screen is a layer itself. */
  layer?: string;
  leaving?: boolean;
  onLeave?(): void;
}) {
  const { t } = useTranslation("voice");
  const [choosing, setChoosing] = useState(false);
  const { phase, micOn, cameraOn, screenOn } = active;
  // A call says in its heading how its connection is.
  const waits = active.kind !== "call" && phase !== "connected" ? phase : null;
  return (
    <footer className="relative z-20 shrink-0" data-testid="voice-bar">
      <div className="pointer-events-none absolute inset-x-0 bottom-full flex flex-col items-center gap-2 p-3 *:pointer-events-auto">
        {waits && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-full bg-sun px-4 py-2 text-sm font-bold text-[#17122b]"
            data-testid="voice-phase"
          >
            <Spinner className="size-4" />
            {t(`screen.${waits}`)}
          </p>
        )}
        {active.audioBlocked && (
          <button
            type="button"
            onClick={() => void unblockAudio()}
            className="pressable sticker flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-sm font-black text-[#17122b]"
          >
            <Volume2 className="size-4" />
            {t("screen.soundBlocked")}
          </button>
        )}
      </div>
      {question && (
        <div className="border-t-2 border-line bg-brand-soft">
          <div className="mx-auto max-w-md px-4 py-3">{question}</div>
        </div>
      )}
      {above && (
        <div className="glass border-t-2 border-line">
          <div className="mx-auto max-w-md px-4 py-2">{above}</div>
        </div>
      )}
      <div className="bg-[#17122b]">
        <div className="mx-auto flex max-w-md items-center gap-0.5 px-2 pt-3 pb-safe min-[22.5rem]:gap-1 min-[22.5rem]:px-4 sm:gap-2">
          {instead ?? (
            <VoiceButton
              label={t(micOn ? "screen.mute" : "screen.unmute")}
              aria-pressed={micOn}
              off={!micOn}
              disabled={phase !== "connected"}
              onClick={() => void voice.toggleMicrophone()}
              data-testid="voice-mic"
            >
              {micOn ? <Mic /> : <MicOff />}
            </VoiceButton>
          )}
          <VoiceButton
            label={t("devices.title")}
            onClick={() => setChoosing(true)}
            data-testid="voice-sound"
          >
            <Volume2 />
          </VoiceButton>
          {hasPictures(active) && (
            <>
              <VoiceButton
                label={t(cameraOn ? "screen.cameraOff" : "screen.cameraOn")}
                aria-pressed={cameraOn}
                off={!cameraOn}
                onClick={() => void voice.toggleCamera()}
                data-testid="voice-camera"
              >
                {cameraOn ? <Video /> : <VideoOff />}
              </VoiceButton>
              {canShareScreen() && (
                <VoiceButton
                  label={t(screenOn ? "screen.stopSharing" : "screen.shareScreen")}
                  aria-pressed={screenOn}
                  off={screenOn}
                  onClick={() => void voice.toggleScreen()}
                >
                  <MonitorUp />
                </VoiceButton>
              )}
              {/* There in every call, dimmed until there is a camera to go to: the others never change places. */}
              <CameraSwitch on={cameraOn} layer={layer} />
            </>
          )}
          {children}
          <span className="flex-1" />
          <VoiceButton
            label={t(`screen.leave.${active.kind}`)}
            danger
            sending={leaving}
            onClick={onLeave}
            data-testid="voice-leave"
          >
            <PhoneOff />
          </VoiceButton>
        </div>
      </div>
      <DevicesDialog open={choosing} onOpenChange={setChoosing} layer={layer} />
    </footer>
  );
}

/**
 * Another camera: on a phone a tap turns it around (front, back); on a computer a list of its
 * cameras. Dimmed while the camera is off, and on a device that has no other.
 */
function CameraSwitch({ on, layer }: { on: boolean; layer?: string }) {
  const { cameras, cameraId } = useCamera();
  const { t } = useTranslation("voice");
  const label = t("screen.switchCamera");
  const none = !on || cameras.length < 2;
  if (none || turnsCameras())
    return (
      <VoiceButton
        label={label}
        disabled={none}
        onClick={() => void flipCamera(voice.connection())}
        data-testid="voice-flip"
      >
        <SwitchCamera />
      </VoiceButton>
    );
  return (
    <Menu
      title={label}
      align="center"
      layer={layer}
      trigger={
        <VoiceButton label={label} data-testid="voice-flip">
          <SwitchCamera />
        </VoiceButton>
      }
      actions={cameras.map((camera, index) => ({
        label: camera.label || t("screen.cameraNumber", { number: index + 1 }),
        icon: camera.deviceId === cameraId ? <Check /> : <span />,
        onSelect: () => void chooseCamera(voice.connection(), camera.deviceId),
      }))}
    />
  );
}

/** The foot of a room's screen while the person is outside: the way in, where the bar is once they are. */
export function VoiceEntrance({
  hint,
  ...button
}: { hint?: string } & Omit<ComponentProps<typeof Button>, "size" | "block">) {
  return (
    <footer className="glass relative z-20 shrink-0 border-t-2 border-line">
      <div className="mx-auto flex max-w-md flex-col gap-2 px-4 pt-3 pb-safe">
        <Button size="lg" block {...button} />
        {hint && <p className="text-center text-xs font-bold text-ink-faint">{hint}</p>}
      </div>
    </footer>
  );
}
