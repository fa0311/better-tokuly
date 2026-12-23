import { useQuery, useQueryClient } from "@tanstack/react-query";
import { live, toMillis } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { liveKeys, refreshStream, STREAM_END_REASON_KEYS, storeStream } from "@tokuly/core/live";
import { useKeepAwake } from "expo-keep-awake";
import { router } from "expo-router";
import {
  ChartNoAxesColumn,
  ExternalLink,
  KeyRound,
  Pencil,
  Swords,
  Wifi,
  WifiOff,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { StatTile, StatTiles } from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { EmptyState, LoadFailed, Section, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useAppInFront } from "#/lib/app-state";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { useScreenInFront } from "#/lib/screen-in-front";
import { useTheme } from "#/lib/theme";
import { LiveChat } from "../chat-panel";
import { analyticsClient, type streamClient, useStream } from "../data";
import { ReceivedGifts } from "../gift-list";
import { clock, formatMoment, thumbnailOf } from "../parts";
import { LivePlayer } from "../player";
import { useLiveRoom } from "../room";
import { ViewersPane } from "../viewers";
import { closeBroadcast, useBroadcast } from "./broadcast";
import { BroadcastPanel } from "./broadcast-panel";
import { IngestPanel } from "./ingest-panel";
import { ViewerChart } from "./parts";
import { PollsPane } from "./polls-pane";
import { RaidSheet } from "./raid-sheet";

const { StreamStatus } = live;

const PANES = ["stream", "chat", "viewers", "polls", "gifts"] as const;
type Pane = (typeof PANES)[number];

const METHODS = ["phone", "encoder"] as const;
type Method = (typeof METHODS)[number];

/** `/studio/live/<id>`: the streamer's control room for one stream of theirs. */
export function ControlRoomScreen({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const query = useStream(streamId);
  if (query.isPending)
    return (
      <SafeAreaView className="flex-1 justify-center bg-bg">
        <Spinner />
      </SafeAreaView>
    );
  if (query.isLoadingError)
    return (
      <SafeAreaView className="flex-1 justify-center bg-bg">
        <LoadFailed
          testID="control-error"
          error={query.error}
          namespace="live"
          retry={() => void query.refetch()}
        />
      </SafeAreaView>
    );
  if (!query.data?.viewer?.isOwner)
    return (
      <SafeAreaView testID="control-not-yours" className="flex-1 justify-center gap-4 bg-bg px-6">
        <EmptyState emoji="🎛️" title={t("studio.notYours")} />
        <Button variant="secondary" onPress={() => router.replace("/live")}>
          {t("notFound.action")}
        </Button>
      </SafeAreaView>
    );
  return <ControlRoom key={query.data.summary?.id} stream={query.data} />;
}

/** Keeps the screen on while it is mounted: the picture goes out only while the phone is awake. */
function KeepScreenOn() {
  useKeepAwake();
  return null;
}

function ControlRoom({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const [pane, setPane] = useState<Pane>("stream");
  const phase = useBroadcast((state) => state.phase);
  const inFront = useScreenInFront();
  useLiveRoom(stream);
  // Leaving the control room ends the broadcast from this phone.
  useEffect(() => () => void closeBroadcast(), []);
  return (
    <View testID="control-room" className="flex-1 bg-bg">
      {phase !== "idle" && <KeepScreenOn />}
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="control-pane"
          items={PANES.map((value) => ({ value, label: t(`control.panes.${value}`) }))}
          value={pane}
          onChange={setPane}
        />
      </View>
      {/* The stream pane stays mounted, since leaving it must not stop the camera, and so does the
          chat, with what is being written in it. The others are read when they are shown. */}
      <View className={pane === "stream" ? "flex-1" : "hidden"}>
        <ScrollView contentContainerClassName="gap-4 px-4 pt-2 pb-12">
          <BroadcastColumn stream={stream} inFront={pane === "stream" && inFront} />
        </ScrollView>
      </View>
      <View className={pane === "chat" ? "flex-1" : "hidden"}>
        <LiveChat stream={stream} />
      </View>
      {pane === "viewers" && <ViewersPane stream={stream} />}
      {pane === "polls" && <PollsPane stream={stream} />}
      {pane === "gifts" && (
        <ReceivedGifts
          channelId={stream.summary?.channel?.id ?? ""}
          streamId={stream.summary?.id ?? ""}
          header={
            stream.studio?.giftsAgeRestricted && (
              <Text testID="gifts-age" className="px-4 pt-2 text-sm font-bold text-ink-soft">
                🎁 {t("gift.ageRestricted")}
              </Text>
            )
          }
        />
      )}
    </View>
  );
}

/** The state of the stream, what can be done with it, and the ways to send its picture. */
function BroadcastColumn({
  stream,
  inFront,
}: {
  stream: live.Stream;
  /** Its pane is shown, and no other screen is over it. */
  inFront: boolean;
}) {
  const { t, i18n } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const summary = stream.summary;
  const [busy, setBusy] = useState(false);
  const [raiding, setRaiding] = useState(false);
  const appInFront = useAppInFront();
  const phase = useBroadcast((state) => state.phase);
  // A picture that already comes in when the room is opened comes from an encoder: the phone's
  // camera stays off.
  const [method, setMethod] = useState<Method>(
    stream.studio?.encoderConnected ? "encoder" : "phone",
  );
  // The key is asked for by choosing the encoder. Where the room chose it, the encoder has its key.
  const [keyAsked, setKeyAsked] = useState(false);
  const sending = phase === "publishing" || phase === "connecting";
  const over = summary?.status === StreamStatus.ENDED;
  // A stream that is over takes no picture: the camera and the microphone go back.
  useEffect(() => {
    if (over) void closeBroadcast();
  }, [over]);
  if (!summary) return null;
  const streamId = summary.id;
  const status = summary.status;
  const ended = status === StreamStatus.ENDED;
  const onAir = status === StreamStatus.LIVE;
  const connected = Boolean(stream.studio?.encoderConnected);
  const autoStart = Boolean(stream.studio?.autoStart);
  const endReason = stream.studio ? STREAM_END_REASON_KEYS[stream.studio.endReason] : undefined;

  /** One request as the account in use; its answer is the stream as it is now. */
  const change = async (
    work: (client: ReturnType<typeof streamClient>) => Promise<{ stream?: live.Stream }>,
    done: string,
  ) => {
    setBusy(true);
    try {
      const answer = await asAccount((account) =>
        work(account.api.service(live.LiveStreamService)),
      );
      if (!answer) return;
      storeStream(queryClient, answer.stream);
      toast.success(done);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "live" }));
    } finally {
      setBusy(false);
    }
  };

  const askFirst = (title: string, body: string, action: string, run: () => void) =>
    void confirm({
      title: title,
      description: body,
      confirmLabel: action,
      danger: true,
      onConfirm: run,
    });

  const remove = () =>
    askFirst(t("control.deleteTitle"), t("control.deleteBody"), t("control.delete"), () => {
      void (async () => {
        setBusy(true);
        try {
          const done = await asAccount((account) =>
            account.api.service(live.LiveStreamService).deleteStream({ streamId }),
          );
          if (!done) return;
          queryClient.removeQueries({ queryKey: liveKeys.streams });
          void queryClient.invalidateQueries({ queryKey: liveKeys.lists });
          router.replace("/live");
        } catch (error) {
          toast.error(errorMessage(error, { namespace: "live" }));
        } finally {
          setBusy(false);
        }
      })();
    });

  return (
    <>
      <Section
        title={t(ended ? "control.overTitle" : onAir ? "control.onAirTitle" : "control.readyTitle")}
        lead={
          ended
            ? endReason && t(`endReason.${endReason}`)
            : onAir
              ? t("control.onAirLead")
              : connected
                ? t(autoStart ? "control.startingLead" : "control.previewLead")
                : t("control.readyLead")
        }
      >
        <View className="gap-3 p-4">
          {/* The streamer's own monitor: what viewers get, silent so that it does not echo. */}
          {!ended && stream.playback && connected && !sending && inFront && appInFront && (
            <View testID="control-monitor" className="overflow-hidden rounded-2xl">
              <LivePlayer
                playback={stream.playback}
                lowLatency
                muted
                poster={thumbnailOf(summary, 640)}
                onSessionLost={() => refreshStream(queryClient, streamId)}
              />
            </View>
          )}
          {!ended && (
            <View
              testID="encoder-state"
              className={`flex-row items-center gap-2 rounded-2xl px-3 py-2 ${connected ? "bg-lime" : "bg-surface-2"}`}
            >
              {connected ? (
                <Wifi size={16} color="#17122b" />
              ) : (
                <WifiOff size={16} color="#8b86a8" />
              )}
              <Text
                className={`text-sm font-bold ${connected ? "text-[#17122b]" : "text-ink-soft"}`}
              >
                {connected
                  ? t("control.encoderConnected", {
                      protocol: (stream.studio?.encoderProtocol || "").toUpperCase(),
                    })
                  : t("control.encoderWaiting")}
              </Text>
            </View>
          )}
          {summary.scheduledAt && status === StreamStatus.UPCOMING && (
            <Text testID="control-scheduled" className="text-sm font-bold text-ink-soft">
              {t("upcoming.startsAt", {
                time: formatMoment(toMillis(summary.scheduledAt), i18n.language),
              })}
            </Text>
          )}
          <View className="flex-row flex-wrap gap-2">
            {status === StreamStatus.UPCOMING && connected && !autoStart && (
              <Button
                testID="control-go-live"
                disabled={busy}
                onPress={() =>
                  void change((client) => client.startStream({ streamId }), t("control.started"))
                }
              >
                {t("control.goLive")}
              </Button>
            )}
            {onAir && (
              <Button
                testID="control-end"
                variant="danger"
                disabled={busy}
                onPress={() =>
                  askFirst(
                    t("control.endTitle"),
                    t(stream.autoArchive ? "control.endBodyArchive" : "control.endBody"),
                    t("control.end"),
                    () =>
                      void change((client) => client.endStream({ streamId }), t("control.ended")),
                  )
                }
              >
                {t("control.end")}
              </Button>
            )}
            {onAir && (
              <Button
                testID="control-raid"
                variant="secondary"
                disabled={busy}
                icon={<Swords size={16} color={colors.ink} />}
                onPress={() => setRaiding(true)}
              >
                {t("raid.action")}
              </Button>
            )}
            {status === StreamStatus.UPCOMING && (
              <Button
                testID="control-cancel"
                variant="secondary"
                disabled={busy}
                onPress={() =>
                  askFirst(
                    t("control.cancelTitle"),
                    t("control.cancelBody"),
                    t("control.cancel"),
                    () =>
                      void change(
                        (client) => client.endStream({ streamId }),
                        t("control.cancelled"),
                      ),
                  )
                }
              >
                {t("control.cancel")}
              </Button>
            )}
            <Button
              testID="control-open-page"
              variant="secondary"
              icon={<ExternalLink size={16} color={colors.ink} />}
              onPress={() => router.push(`/live/${summary.shortId}` as never)}
            >
              {t("control.openPage")}
            </Button>
            <Button
              testID="control-edit"
              variant="secondary"
              icon={<Pencil size={16} color={colors.ink} />}
              onPress={() => router.push(`/studio/live/${summary.shortId}/edit` as never)}
            >
              {t("control.edit")}
            </Button>
            {ended && (
              <Button
                testID="control-analytics"
                variant="secondary"
                icon={<ChartNoAxesColumn size={16} color={colors.ink} />}
                onPress={() => router.push(`/studio/live/${summary.shortId}/analytics` as never)}
              >
                {t("analytics.open")}
              </Button>
            )}
            {ended && (
              <Button testID="control-delete" variant="ghost" disabled={busy} onPress={remove}>
                {t("control.delete")}
              </Button>
            )}
          </View>
          {ended && stream.studio?.archiveError && (
            <Text className="text-sm font-bold text-danger">{t("archive.failed")}</Text>
          )}
        </View>
      </Section>
      {(onAir || (connected && !ended)) && <Health streamId={streamId} />}
      {!ended && (
        <Section title={t("control.methodTitle")} lead={t("control.methodLeadPhone")}>
          <View className="gap-4 p-4">
            <ChoiceChips
              testID="control-method"
              label={t("control.methodTitle")}
              value={method}
              options={METHODS.map((value) => ({ value, label: t(`control.method.${value}`) }))}
              onChange={(next) => {
                if (sending) {
                  toast(t("publish.stopFirst"));
                  return;
                }
                // The camera is the phone's way alone.
                if (next === "encoder") void closeBroadcast();
                setKeyAsked(next === "encoder");
                setMethod(next);
              }}
            />
            {method === "phone" ? (
              <BroadcastPanel streamId={streamId} />
            ) : !keyAsked ? (
              <Button
                testID="ingest-open"
                variant="secondary"
                icon={<KeyRound size={16} color={colors.ink} />}
                onPress={() => setKeyAsked(true)}
              >
                {t("ingest.open")}
              </Button>
            ) : (
              // The key is held only while it can be seen: not under another pane or screen.
              inFront && <IngestPanel streamId={streamId} />
            )}
          </View>
        </Section>
      )}
      {onAir && raiding && <RaidSheet streamId={streamId} onClose={() => setRaiding(false)} />}
    </>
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
