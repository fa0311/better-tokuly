import type { common } from "@tokuly/api";
import { callLine, callTiles, playTime } from "@tokuly/core/chat";
import type { Track } from "livekit-client";
import {
  Grid2x2,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  MonitorUp,
  PhoneOff,
  RectangleHorizontal,
  SwitchCamera,
  Video,
  VideoOff,
} from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNameOf } from "#/components/identity";
import { AudioButton } from "#/features/voice/audio-button";
import { flipCamera, useCamera } from "#/features/voice/camera";
import { canShareScreen } from "#/features/voice/screen";
import { voice } from "#/features/voice/session";
import { useLayout } from "#/lib/layout";
import { useTheme } from "#/lib/theme";
import { useConversation } from "../data";
import { useLive } from "../live";
import { useTitleOf } from "../text";
import type { ActiveCall } from "./session";
import { type CallView, canGrid, Stage } from "./tiles";

/** Seconds since `since` (ms since the epoch), ticking; 0 while unset. */
function useElapsed(since: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!since) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [since]);
  return since ? Math.max(0, (now - since) / 1000) : 0;
}

/**
 * The call the person is in, over every screen: everybody in it (`Stage`) and the buttons.
 * Shrunk, it is a pill at the top that leads back to it.
 */
export function CallScreen({ active, me }: { active: ActiveCall; me: common.UserSummary }) {
  // The connection changes in place (participants, tracks, who speaks) and `active.revision` says
  // when. The compiler would keep what was read from it.
  "use no memo";
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const insets = useSafeAreaInsets();
  const call = useLive((state) => (active.id ? state.calls[active.id] : undefined));
  const conversation = useConversation(active.call.conversationId).data;
  const title = conversation ? titleOf(conversation, me.id) : "";
  const nameOf = useNameOf();
  const front = useCamera((state) => state.front);
  const [view, setView] = useState<CallView>("speaker");
  const connected = active.phase === "connected" || active.phase === "reconnecting";
  const tiles = callTiles<Track>({
    room: (connected && voice.connection()) || undefined,
    call,
    me,
    frontCamera: front,
    nameOf: (user) => nameOf({ user }),
  });
  const line = callLine({ ...active, ...active.call }, call);
  const elapsed = useElapsed(line.kind === "talking" ? line.since : 0);
  const status = line.kind === "talking" ? playTime(elapsed) : t(`call.status.${line.kind}`);

  if (active.minimized)
    return (
      <View
        testID="call-pill"
        className="absolute inset-x-3 flex-row items-center gap-2 rounded-full bg-ink py-2 pr-2 pl-4"
        style={{ top: insets.top + 8, zIndex: 50, elevation: 10 }}
      >
        <Pressable
          testID="call-expand"
          accessibilityRole="button"
          accessibilityLabel={t("call.expand")}
          onPress={() => voice.setMinimized(false)}
          className="flex-1 flex-row items-center gap-2"
        >
          <Maximize2 size={16} color="#ffffff" />
          <Text numberOfLines={1} className="shrink text-sm font-black text-bg">
            {t("call.title", { name: title })}
          </Text>
          <Text
            className="text-xs font-bold text-bg opacity-70"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {status}
          </Text>
        </Pressable>
        <HangUp small />
      </View>
    );

  const grid = view === "grid" && canGrid(tiles);
  return (
    <View
      testID="call-screen"
      className="absolute inset-0 bg-[#17122b]"
      style={{ zIndex: 50, elevation: 10, paddingTop: insets.top + 8 }}
    >
      <View className="flex-row items-center gap-3 px-4">
        <Control
          testID="call-minimize"
          label={t("call.minimize")}
          onPress={() => voice.setMinimized(true)}
          small
        >
          <Minimize2 size={20} color="#ffffff" />
        </Control>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-base font-black text-white">
            {title}
          </Text>
          <Text
            testID="call-status"
            className="text-sm font-bold text-white/75"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {status}
          </Text>
        </View>
        {canGrid(tiles) && (
          <Control
            testID="call-view"
            label={t(grid ? "call.speakerView" : "call.gridView")}
            onPress={() => setView(grid ? "speaker" : "grid")}
            small
          >
            {grid ? (
              <RectangleHorizontal size={20} color="#ffffff" />
            ) : (
              <Grid2x2 size={20} color="#ffffff" />
            )}
          </Control>
        )}
      </View>
      <View className="flex-1 p-3">
        <Stage tiles={tiles} view={view} />
      </View>
      <Controls active={active} bottom={insets.bottom + 16} />
    </View>
  );
}

function Controls({ active, bottom }: { active: ActiveCall; bottom: number }) {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  return (
    <View className="items-center pt-1" style={{ paddingBottom: bottom }}>
      <View className="w-full max-w-md flex-row items-center justify-between px-4">
        <Control
          testID="call-mic"
          label={t(active.micOn ? "call.mute" : "call.unmute")}
          selected={!active.micOn}
          onPress={() => void voice.toggleMicrophone()}
        >
          {active.micOn ? <Mic size={24} color="#ffffff" /> : <MicOff size={24} color="#17122b" />}
        </Control>
        <AudioButton>
          {({ label, disabled, onPress, icon }) => (
            <Control testID="call-audio" label={label} disabled={disabled} onPress={onPress}>
              {icon(24, "#ffffff")}
            </Control>
          )}
        </AudioButton>
        <Control
          testID="call-camera"
          label={t(active.cameraOn ? "call.cameraOff" : "call.cameraOn")}
          selected={!active.cameraOn}
          onPress={() => void voice.toggleCamera()}
        >
          {active.cameraOn ? (
            <Video size={24} color="#ffffff" />
          ) : (
            <VideoOff size={24} color="#17122b" />
          )}
        </Control>
        {/* There in every call, off until the camera is on: the others never change places. */}
        <Control
          testID="call-flip"
          label={tm("chat.call.flip")}
          disabled={!active.cameraOn}
          onPress={() => void flipCamera(voice.connection())}
        >
          <SwitchCamera size={24} color="#ffffff" />
        </Control>
        {canShareScreen() && (
          <Control
            testID="call-share-screen"
            label={t(active.screenOn ? "call.stopSharing" : "call.shareScreen")}
            selected={active.screenOn}
            onPress={() => void voice.toggleScreen()}
          >
            <MonitorUp size={24} color={active.screenOn ? "#17122b" : "#ffffff"} />
          </Control>
        )}
        <HangUp />
      </View>
    </View>
  );
}

function Control({
  testID,
  label,
  selected,
  disabled,
  small,
  onPress,
  children,
}: {
  testID: string;
  label: string;
  selected?: boolean;
  disabled?: boolean;
  /** In the header rather than the row at the foot. */
  small?: boolean;
  onPress(): void;
  children: ReactNode;
}) {
  // Six in a row: on narrow phones each is a little smaller.
  const { width } = useLayout();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={disabled ? { disabled } : undefined}
      disabled={disabled}
      onPress={onPress}
      className={`${small || width < 360 ? "size-11" : width < 420 ? "size-12" : "size-14"} items-center justify-center rounded-full ${selected ? "bg-white" : "bg-white/20"} ${disabled ? "opacity-40" : ""}`}
    >
      {children}
    </Pressable>
  );
}

function HangUp({ small }: { small?: boolean }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <Pressable
      testID="call-hangup"
      accessibilityRole="button"
      accessibilityLabel={t("call.leave")}
      onPress={() => void voice.leave()}
      className={`items-center justify-center rounded-full bg-danger ${small ? "size-9" : "size-14"}`}
    >
      <PhoneOff size={small ? 18 : 26} color={colors["on-brand"]} />
    </Pressable>
  );
}
