import { VideoView } from "@livekit/react-native";
import { callLine, playTime } from "@tokuly/core/chat";
import type { RemoteParticipant, VideoTrack } from "livekit-client";
import { Track } from "livekit-client";
import {
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  SwitchCamera,
  Video,
  VideoOff,
} from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UserFace, UserName } from "#/components/identity";
import { useLayout } from "#/lib/layout";
import { useTheme } from "#/lib/theme";
import type { AudioRoute } from "#/platform/audio-route";
import { useConversation } from "../data";
import { useLive } from "../live";
import { useTitleOf } from "../text";
import { otherRoute, startRoute, useAudioRoute } from "./audio-route";
import { AudioRouteIcon, AudioRouteSheet } from "./audio-route-sheet";
import {
  type ActiveCall,
  currentRoom,
  flipCamera,
  hangUp,
  setMinimized,
  toggleCamera,
  toggleMicrophone,
} from "./session";

/** A remote person's camera, while it is on. */
function cameraOf(participant: RemoteParticipant): VideoTrack | undefined {
  const publication = participant.getTrackPublication(Track.Source.Camera);
  return publication && !publication.isMuted ? (publication.videoTrack ?? undefined) : undefined;
}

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
 * The call the person is in, over every screen: the others (their camera,
 * or who they are), the person's own camera in a corner, and the buttons.
 * Shrunk, it is a pill at the top that leads back to it.
 */
export function CallScreen({ active, myId }: { active: ActiveCall; myId: string }) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const insets = useSafeAreaInsets();
  const call = useLive((state) => (active.callId ? state.calls[active.callId] : undefined));
  const conversation = useConversation(active.conversationId).data;
  const title = conversation ? titleOf(conversation, myId) : "";
  // `active.revision` changes with every track and participant: what the connection holds is read again.
  const room = currentRoom();
  const remotes = room ? [...room.remoteParticipants.values()] : [];
  const others = (call?.participants ?? [])
    .flatMap((participant) => (participant.user ? [participant.user] : []))
    .filter((user) => user.id !== myId);
  const line = callLine(active, call);
  const audio = useAudioRoute(active.phase === "connected" || active.phase === "reconnecting");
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
          onPress={() => setMinimized(false)}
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

  const remoteCamera = remotes.map(cameraOf).find(Boolean);
  const localCamera = active.cameraOn
    ? (room?.localParticipant.getTrackPublication(Track.Source.Camera)?.videoTrack ?? undefined)
    : undefined;
  return (
    <View
      testID="call-screen"
      className="absolute inset-0 bg-black"
      style={{ zIndex: 50, elevation: 10 }}
    >
      {remoteCamera ? (
        <VideoView videoTrack={remoteCamera} objectFit="cover" style={{ flex: 1 }} zOrder={0} />
      ) : (
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <View className="flex-row flex-wrap justify-center gap-3">
            {others.slice(0, 6).map((user) => (
              <UserFace link={false} key={user.id} user={user} size="xl" />
            ))}
          </View>
          {others.length === 1 ? (
            <UserName link={false} user={others[0]} size="xl" className="font-black text-white" />
          ) : (
            <Text numberOfLines={2} className="text-center text-2xl font-black text-white">
              {title}
            </Text>
          )}
        </View>
      )}
      <Text
        testID="call-status"
        className="absolute inset-x-0 text-center text-base font-bold text-white"
        style={{ top: insets.top + 56, fontVariant: ["tabular-nums"] }}
      >
        {status}
      </Text>
      {localCamera ? (
        <View
          // Which camera is in use, for the end-to-end flows: the picture itself says nothing to them.
          testID={active.frontCamera ? "call-self-front" : "call-self-back"}
          className="absolute right-4 overflow-hidden rounded-2xl"
          style={{ top: insets.top + 16, width: 110, height: 160 }}
        >
          <VideoView
            videoTrack={localCamera}
            objectFit="cover"
            mirror={active.frontCamera}
            zOrder={1}
            style={{ flex: 1 }}
          />
        </View>
      ) : null}
      <View className="absolute left-4 flex-row gap-3" style={{ top: insets.top + 16 }}>
        <Control
          testID="call-minimize"
          label={t("call.minimize")}
          onPress={() => setMinimized(true)}
        >
          <Minimize2 size={20} color="#ffffff" />
        </Control>
      </View>
      <Controls active={active} audio={audio} bottom={insets.bottom + 24} />
    </View>
  );
}

function Controls({
  active,
  audio,
  bottom,
}: {
  active: ActiveCall;
  audio: ReturnType<typeof useAudioRoute>;
  bottom: number;
}) {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  // The list of outputs, while it is open: the ones it opened with.
  const [listed, setListed] = useState<AudioRoute[] | null>(null);
  const { outputs, choose } = audio;
  const route = outputs ? outputs.inUse : startRoute(active.video);
  const press = () => {
    if (!outputs) return;
    const other = otherRoute(outputs);
    if (other) void choose(other);
    else setListed(outputs.routes);
  };
  return (
    <View className="absolute inset-x-0 items-center" style={{ bottom }}>
      <View className="w-full max-w-sm flex-row items-center justify-between px-4">
        <Control
          testID="call-mic"
          label={t(active.micOn ? "call.mute" : "call.unmute")}
          selected={!active.micOn}
          onPress={() => void toggleMicrophone()}
        >
          {active.micOn ? <Mic size={24} color="#ffffff" /> : <MicOff size={24} color="#17122b" />}
        </Control>
        <Control
          testID="call-audio"
          label={
            route
              ? tm("chat.call.audio.now", { route: tm(`chat.call.audio.${route}`) })
              : tm("chat.call.audio.title")
          }
          disabled={!outputs || outputs.routes.length < 2}
          onPress={press}
        >
          <AudioRouteIcon route={route} size={24} color="#ffffff" />
        </Control>
        <Control
          testID="call-camera"
          label={t(active.cameraOn ? "call.cameraOff" : "call.cameraOn")}
          selected={!active.cameraOn}
          onPress={() => void toggleCamera()}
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
          onPress={() => void flipCamera()}
        >
          <SwitchCamera size={24} color="#ffffff" />
        </Control>
        <HangUp />
      </View>
      {listed && outputs && (
        <AudioRouteSheet
          opened={listed}
          outputs={outputs}
          onChoose={(chosen) => void choose(chosen)}
          onClose={() => setListed(null)}
        />
      )}
    </View>
  );
}

function Control({
  testID,
  label,
  selected,
  disabled,
  onPress,
  children,
}: {
  testID: string;
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress(): void;
  children: ReactNode;
}) {
  // Five in a row: on the narrowest phones each is a little smaller.
  const { width } = useLayout();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={disabled ? { disabled } : undefined}
      disabled={disabled}
      onPress={onPress}
      className={`${width < 360 ? "size-12" : "size-14"} items-center justify-center rounded-full ${selected ? "bg-white" : "bg-white/20"} ${disabled ? "opacity-40" : ""}`}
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
      onPress={() => void hangUp()}
      className={`items-center justify-center rounded-full bg-danger ${small ? "size-9" : "size-16"}`}
    >
      <PhoneOff size={small ? 18 : 26} color={colors["on-brand"]} />
    </Pressable>
  );
}
