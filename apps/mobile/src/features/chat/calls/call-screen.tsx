import { chat, type common } from "@tokuly/api";
import { roomOfCall } from "@tokuly/core/actions";
import { callLine, callTiles, playTime } from "@tokuly/core/chat";
import type { Track } from "livekit-client";
import { Grid2x2, MapPinned, Minimize2, RectangleHorizontal } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FullScreenOverAll } from "#/components/full-screen-modal";
import { useNameOf } from "#/components/identity";
import { SystemBars } from "#/components/system-bars";
import { useSlotActions } from "#/features/engagement/action-tiles";
import { useRoomOnMap } from "#/features/engagement/show-on-map";
import { VoiceBar, VoiceButton } from "#/features/voice/bar";
import { useCamera } from "#/features/voice/camera";
import { voice } from "#/features/voice/session";
import { SmallPlayer } from "#/features/voice/small-player";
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

/** To the friends in the call on the map, which goes on in the small player. In its place in every call. */
function CallOnMap({
  call,
  direct,
  myId,
}: {
  call: chat.Call | undefined;
  direct: boolean;
  myId: string;
}) {
  const { room, people } = roomOfCall(call, direct, myId);
  const [entry] = useSlotActions(useRoomOnMap(room, people), {});
  if (!entry) return null;
  return (
    <View className={entry.refused ? "opacity-55" : undefined}>
      <VoiceButton
        testID="call-on-map"
        label={entry.label}
        onPress={() => {
          if (!entry.refused) voice.setMinimized(true);
          entry.onPress();
        }}
        small
        icon={(size, color) => <MapPinned size={size} color={color} />}
      />
    </View>
  );
}

/**
 * The call the person is in, over every screen: everybody in it (`Stage`) and the buttons.
 * Shrunk, it is the small player that leads back to it.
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

  const grid = view === "grid" && canGrid(tiles);
  const shown = (
    <View
      testID="call-screen"
      className="flex-1 bg-[#17122b]"
      style={{ paddingTop: insets.top + 8 }}
    >
      <SystemBars on="dark" />
      {/* Drawn by hand: the bar over a call. */}
      <View className="flex-row items-center gap-3 px-4">
        <VoiceButton
          testID="call-minimize"
          label={t("call.minimize")}
          onPress={() => voice.setMinimized(true)}
          small
          icon={(size, color) => <Minimize2 size={size} color={color} />}
        />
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
          <VoiceButton
            testID="call-view"
            label={t(grid ? "call.speakerView" : "call.gridView")}
            onPress={() => setView(grid ? "speaker" : "grid")}
            small
            icon={(size, color) =>
              grid ? (
                <RectangleHorizontal size={size} color={color} />
              ) : (
                <Grid2x2 size={size} color={color} />
              )
            }
          />
        )}
        <CallOnMap
          call={call}
          direct={conversation?.kind === chat.ConversationKind.DIRECT}
          myId={me.id}
        />
      </View>
      <View className="flex-1 p-3">
        <Stage tiles={tiles} view={view} />
      </View>
      <VoiceBar active={active} />
    </View>
  );
  return (
    <>
      <FullScreenOverAll
        visible={!active.minimized}
        onClose={() => voice.setMinimized(true)}
        animation="fade"
      >
        {shown}
      </FullScreenOverAll>
      {active.minimized && (
        <SmallPlayer
          active={active}
          title={title}
          line={status}
          onOpen={() => voice.setMinimized(false)}
        />
      )}
    </>
  );
}
