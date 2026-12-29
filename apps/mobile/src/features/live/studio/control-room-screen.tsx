import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { lastStreamQuery, liveKeys } from "@tokuly/core/live";
import { useKeepAwake } from "expo-keep-awake";
import { router, useFocusEffect } from "expo-router";
import { Settings2 } from "lucide-react-native";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { StatTile, StatTiles } from "#/components/charts";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { useHandleOf, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { useMyChannels } from "#/features/video/studio/data";
import { useNow } from "#/lib/clock";
import { useScreenInFront } from "#/lib/screen-in-front";
import { useTheme } from "#/lib/theme";
import { LiveChat } from "../chat-panel";
import { ChatSettingsSheet } from "../chat-settings";
import { analyticsClient, streamClient, useStream } from "../data";
import { ReceivedGifts } from "../gift-list";
import { clock } from "../parts";
import { useLiveRoom } from "../room";
import { ViewersPane } from "../viewers";
import { closeBroadcast, useBroadcast } from "./broadcast";
import { NoChannel, ViewerChart } from "./parts";
import { PollsPane } from "./polls-pane";
import { type NewStream, Stage } from "./stage";

const { StreamStatus } = live;

const PANES = ["stream", "chat", "viewers", "polls", "gifts"] as const;
type Pane = (typeof PANES)[number];

/**
 * `/studio/live/new` (without a stream) and `/studio/live/<id>`: going live, and the control room
 * of one stream of the person. One screen from before the stream exists to after it is over: it
 * opens on the camera's picture, and the stream is made when the person goes on air.
 */
export function ControlRoomScreen({ streamId: given = "" }: { streamId?: string }) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  /** The stream that was made here: this screen, its camera running, is its control room then. */
  const [made, setMade] = useState("");
  const streamId = given || made;
  const isNew = streamId === "";
  const query = useStream(streamId);
  const mine = useMyChannels();
  const { refetch } = mine;
  // Back from making the first channel.
  useFocusEffect(
    useCallback(() => {
      if (!given) void refetch();
    }, [given, refetch]),
  );
  const [channelId, setChannelId] = useState("");
  const channels = mine.data?.channels ?? [];
  const channel = (channels.find(({ summary }) => summary?.id === channelId) ?? channels[0])
    ?.summary;
  const last = useQuery({
    ...lastStreamQuery(streamClient, channel?.id ?? ""),
    enabled: isNew && channel !== undefined,
    // Another channel: the settings on the screen stay until its own are there.
    placeholderData: keepPreviousData,
  });

  const instead = (children: ReactNode) => (
    <SafeAreaView edges={["bottom"]} className="flex-1 justify-center gap-4 bg-bg px-6">
      {children}
    </SafeAreaView>
  );
  if (isNew) {
    if (notRead(mine))
      return instead(<NotRead testID="control-error" query={mine} namespace="live" />);
    if (!channel) return instead(<NoChannel />);
    if (notRead(last))
      return instead(<NotRead testID="control-error" query={last} namespace="live" />);
  } else {
    if (notRead(query))
      return instead(<NotRead testID="control-error" query={query} namespace="live" />);
    if (!query.data?.viewer?.isOwner)
      return instead(
        <View testID="control-not-yours" className="gap-4">
          <EmptyState emoji="🎛️" title={t("studio.notYours")} />
          <Button variant="secondary" block onPress={() => router.replace("/live")}>
            {t("notFound.action")}
          </Button>
        </View>,
      );
  }
  return (
    <ControlRoom
      key={given}
      stream={isNew ? undefined : (query.data ?? undefined)}
      onMade={setMade}
      fresh={{
        channel,
        last: last.data ?? null,
        ready: !last.isPlaceholderData,
        channels: channels.length > 1 && (
          <SelectField
            testID="form-channel"
            label={t("studio.channelPicker")}
            value={channel?.id ?? ""}
            options={channels.map(({ summary }) => ({
              value: summary?.id ?? "",
              label: nameOf({ channel: summary }),
              hint: handleOf({ channel: summary }),
            }))}
            onChange={setChannelId}
          />
        ),
      }}
    />
  );
}

/** Keeps the screen on while it is mounted: the picture goes out only while the phone is awake. */
function KeepScreenOn() {
  useKeepAwake();
  return null;
}

/** Keeps the open stream current. */
function Room({ stream }: { stream: live.Stream }) {
  useLiveRoom(stream);
  return null;
}

function ControlRoom({
  stream,
  fresh,
  onMade,
}: {
  stream: live.Stream | undefined;
  fresh: NewStream;
  onMade(shortId: string): void;
}) {
  const { t } = useTranslation("live");
  const [pane, setPane] = useState<Pane>("stream");
  const [height, setHeight] = useState<number>();
  const phase = useBroadcast((state) => state.phase);
  const inFront = useScreenInFront();
  // Leaving the control room ends the broadcast from this phone.
  useEffect(() => () => void closeBroadcast(), []);
  const notYet = <EmptyState emoji="📡" title={t("stage.notYet")} />;
  return (
    <View testID="control-room" className="flex-1 bg-bg">
      {phase !== "idle" && <KeepScreenOn />}
      {stream && <Room stream={stream} />}
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="control-pane"
          items={PANES.map((value) => ({ value, label: t(`control.panes.${value}`) }))}
          value={pane}
          onChange={setPane}
        />
      </View>
      {/* The stage stays mounted, since leaving it must not stop the camera, and so does the chat,
          with what is being written in it. The others are read when they are shown. */}
      <View
        className={pane === "stream" ? "flex-1" : "hidden"}
        onLayout={(event) => {
          // Hidden, it has no height: the stage keeps the one it had.
          if (event.nativeEvent.layout.height > 0) setHeight(event.nativeEvent.layout.height);
        }}
      >
        <ScrollView contentContainerClassName="grow" keyboardShouldPersistTaps="handled">
          {/* As high as the pane; how the stream does comes under it, which moves nothing. */}
          <View style={{ height, minHeight: 480 }}>
            <Stage
              stream={stream}
              fresh={fresh}
              onMade={onMade}
              inFront={pane === "stream" && inFront}
            />
          </View>
          {stream?.summary?.status === StreamStatus.LIVE && (
            <View className="px-4 pt-4 pb-12">
              <Health streamId={stream.summary.id} />
            </View>
          )}
        </ScrollView>
      </View>
      <View className={pane === "chat" ? "flex-1" : "hidden"}>
        {stream ? (
          <>
            <ChatHeader stream={stream} />
            <LiveChat stream={stream} />
          </>
        ) : (
          notYet
        )}
      </View>
      {pane === "viewers" && (stream ? <ViewersPane stream={stream} /> : notYet)}
      {pane === "polls" && (stream ? <PollsPane stream={stream} /> : notYet)}
      {pane === "gifts" &&
        (stream ? (
          <ReceivedGifts
            channelId={stream.summary?.channel?.id ?? ""}
            streamId={stream.summary?.id ?? ""}
          />
        ) : (
          notYet
        ))}
    </View>
  );
}

/** Over the chat of the control room: slow mode while it is on, and the chat's rules. */
function ChatHeader({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const [ruling, setRuling] = useState(false);
  const slow = stream.chat?.slowModeSeconds ?? 0;
  if (stream.summary?.status === StreamStatus.ENDED) return null;
  return (
    <View className="flex-row items-center gap-2 border-b-2 border-line pr-2 pl-4">
      <Text accessibilityRole="header" className="min-w-0 flex-1 font-black text-ink">
        {t("chat.title")}
      </Text>
      {slow > 0 && (
        <Text className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-soft">
          {t("chat.slowBadge", { count: slow })}
        </Text>
      )}
      <IconButton
        testID="chat-settings"
        look="bar"
        label={t("chatSettings.open")}
        icon={<Settings2 size={20} color={colors.ink} />}
        onPress={() => setRuling(true)}
      />
      {ruling && <ChatSettingsSheet stream={stream} onClose={() => setRuling(false)} />}
    </View>
  );
}

/** How the stream is doing, once its picture comes in: who watches, how busy the chat is, what came in. */
function Health({ streamId }: { streamId: string }) {
  const { t, i18n } = useTranslation("live");
  const query = useQuery({
    queryKey: liveKeys.realtimeStats(streamId),
    queryFn: async () => (await analyticsClient().getRealtimeStats({ streamId })).stats ?? null,
    refetchInterval: 5000,
  });
  const now = useNow(1000);
  const stats = query.data;
  if (!stats) return null;
  const count = (value: bigint) => compactCount(Number(value), i18n.language);
  // Between two answers the uptime keeps counting on its own.
  const since = Math.max(0, Math.floor((now - query.dataUpdatedAt) / 1000));
  return (
    <View testID="control-health" className="gap-3">
      <Text accessibilityRole="header" className="px-1 text-lg font-black text-ink">
        {t("health.title")}
      </Text>
      <StatTiles>
        <StatTile
          testID="health-viewers"
          label={t("health.viewers")}
          value={count(stats.viewers)}
        />
        <StatTile label={t("health.peak")} value={count(stats.peakViewers)} />
        <StatTile
          label={t("health.uptime")}
          value={
            stats.status === StreamStatus.LIVE ? clock(Number(stats.uptimeSeconds) + since) : "–"
          }
        />
        <StatTile label={t("health.likes")} value={count(stats.likeCount)} />
        <StatTile label={t("health.chat")} value={count(stats.chatMessageCount)} />
        <StatTile label={t("health.chatRate")} value={count(stats.chatMessagesPerMinute)} />
        <StatTile label={t("health.gifts")} value={count(stats.giftCoins)} />
        <StatTile label={t("health.subscribers")} value={count(stats.newSubscribers)} />
      </StatTiles>
      <ViewerChart samples={stats.viewerSamples} title={t("health.chart")} />
    </View>
  );
}
