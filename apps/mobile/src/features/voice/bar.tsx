import { hasPictures, type VoiceSession } from "@tokuly/core/voice";
import {
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  SwitchCamera,
  Video,
  VideoOff,
} from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFootBar } from "#/components/stands-on-top";
import { useLayout } from "#/lib/layout";
import { AudioButton } from "./audio-button";
import { flipCamera } from "./camera";
import { canShareScreen } from "./screen";
import { voice } from "./session";

/** On a light button. */
const DARK = "#17122b";
const LIGHT = "#ffffff";

/** A round button of the bar. `off`: what it is for is turned off, and it stands out for that. */
export function VoiceButton({
  testID,
  label,
  on,
  off,
  danger,
  disabled,
  small,
  onPress,
  icon,
}: {
  testID: string;
  label: string;
  /** For a button that turns something on and off. */
  on?: boolean;
  off?: boolean;
  danger?: boolean;
  disabled?: boolean;
  /** In a heading rather than at the foot. */
  small?: boolean;
  onPress(): void;
  icon(size: number, color: string): ReactNode;
}) {
  // Six in a row: on narrow phones each is a little smaller.
  const { width } = useLayout();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: on }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      className={`${small || width < 360 ? "size-11" : width < 420 ? "size-12" : "size-14"} items-center justify-center rounded-full ${danger ? "bg-danger" : off ? "bg-white" : "bg-white/20"} ${disabled ? "opacity-40" : ""}`}
    >
      {icon(small ? 20 : 24, off || danger ? DARK : LIGHT)}
    </Pressable>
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
  onLeave = () => void voice.leave(),
}: {
  active: VoiceSession;
  /** In the microphone's place for who does not talk here: the way to ask for it. */
  instead?: ReactNode;
  /** Buttons only this room has. */
  children?: ReactNode;
  onLeave?(): void;
}) {
  const { t } = useTranslation("voice");
  const { t: tm } = useTranslation("mobile");
  const { bottom } = useSafeAreaInsets();
  const { phase, micOn, cameraOn, screenOn } = active;
  // A call says in its heading how its connection is.
  const waits = active.kind !== "call" && phase !== "connected" ? phase : null;
  return (
    <View
      testID="voice-bar"
      onLayout={useFootBar()}
      className="bg-[#17122b]"
      style={{ paddingBottom: bottom + 12 }}
    >
      {waits && (
        <View pointerEvents="none" className="absolute inset-x-0 bottom-full items-center p-3">
          <Text
            testID="voice-phase"
            className="overflow-hidden rounded-full bg-sun px-4 py-2 text-sm font-bold text-[#17122b]"
          >
            {t(`screen.${waits}`)}
          </Text>
        </View>
      )}
      <View className="w-full max-w-md flex-row items-center gap-2 self-center px-4 pt-3">
        {instead ?? (
          <VoiceButton
            testID="voice-mic"
            label={t(micOn ? "screen.mute" : "screen.unmute")}
            on={micOn}
            off={!micOn}
            disabled={phase !== "connected"}
            onPress={() => void voice.toggleMicrophone()}
            icon={(size, color) =>
              micOn ? <Mic size={size} color={color} /> : <MicOff size={size} color={color} />
            }
          />
        )}
        <AudioButton>{(control) => <VoiceButton testID="voice-audio" {...control} />}</AudioButton>
        {hasPictures(active) && (
          <>
            <VoiceButton
              testID="voice-camera"
              label={t(cameraOn ? "screen.cameraOff" : "screen.cameraOn")}
              on={cameraOn}
              off={!cameraOn}
              onPress={() => void voice.toggleCamera()}
              icon={(size, color) =>
                cameraOn ? (
                  <Video size={size} color={color} />
                ) : (
                  <VideoOff size={size} color={color} />
                )
              }
            />
            {canShareScreen() && (
              <VoiceButton
                testID="voice-share-screen"
                label={t(screenOn ? "screen.stopSharing" : "screen.shareScreen")}
                on={screenOn}
                off={screenOn}
                onPress={() => void voice.toggleScreen()}
                icon={(size, color) => <MonitorUp size={size} color={color} />}
              />
            )}
            {/* There in every call, dimmed until the camera is on: the others never change places. */}
            <VoiceButton
              testID="voice-flip"
              label={tm("chat.call.flip")}
              disabled={!cameraOn}
              onPress={() => void flipCamera(voice.connection())}
              icon={(size, color) => <SwitchCamera size={size} color={color} />}
            />
          </>
        )}
        {children}
        <View className="flex-1" />
        <VoiceButton
          testID="voice-leave"
          label={t(`screen.leave.${active.kind}`)}
          danger
          onPress={onLeave}
          icon={(size, color) => <PhoneOff size={size} color={color} />}
        />
      </View>
    </View>
  );
}

/** The foot of a room's screen while the person is outside: the way in, where the bar is once they are. */
export function VoiceEntrance({ hint, children }: { hint: string; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      onLayout={useFootBar()}
      className="gap-2 border-t border-line bg-surface px-4 pt-3"
      style={{ paddingBottom: bottom + 8 }}
    >
      {children}
      <Text className="text-center text-xs text-ink-soft">{hint}</Text>
    </View>
  );
}
