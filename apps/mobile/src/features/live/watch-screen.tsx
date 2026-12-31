import { useQuery, useQueryClient } from "@tanstack/react-query";
import { common, engagement, live, toMillis } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import {
  ARCHIVE_NOTES,
  addChatMessages,
  archiveState,
  isOpenStreamVisibility,
  liveQueries,
  refreshStream,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, type VideoPlayer, VideoView } from "expo-video";
import {
  Bell,
  BellRing,
  ChartColumn,
  ChevronDown,
  ExternalLink,
  Film,
  type LucideIcon,
  Scissors,
  Settings2,
  ShieldCheck,
  SquarePlay,
  Swords,
  Users,
} from "lucide-react-native";
import { type ReactNode, type RefObject, useEffect, useEffectEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, type HostInstance, Pressable, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { UserFace, useHeldChannel, useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { NotRead, notRead } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { FloatingBack } from "#/components/screen-header";
import { FlatList } from "#/components/scroll-view";
import { StandsOnTop, useKeepsFoot } from "#/components/stands-on-top";
import { SystemBars } from "#/components/system-bars";
import { toast } from "#/components/toast";
import { UnderHead } from "#/components/under-head";
import { VideoStage } from "#/components/video-stage";
import {
  ActionsToCome,
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { useEngagement, useLike } from "#/features/engagement/data";
import { asAccount } from "#/features/session/as-account";
import { videoClient } from "#/features/video/data";
import { webScreenHref } from "#/features/web/handoff";
import { useAppInFront } from "#/lib/app-state";
import { mediaUrl, webLink } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { RECORDED_BUFFER } from "#/lib/playback";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { screenFor } from "#/seams/links";
import { ChatLine } from "./chat-line";
import { ChatHeader, LiveChat } from "./chat-panel";
import { ChatSettingsSheet } from "./chat-settings";
import type { ComposerHandle } from "./composer";
import { chatClient, streamClient, useGiftTiers, useStream } from "./data";
import { StreamDetailsSheet } from "./details-sheet";
import {
  Countdown,
  LiveMark,
  StreamCard,
  thumbnailOf,
  useFormatMoment,
  ViewerCount,
} from "./parts";
import { LivePlayer, type LivePlayerHandle } from "./player";
import { StreamPollSheet } from "./poll";
import { useLiveRoom, useWatchingReport } from "./room";
import { ViewersSheet } from "./viewers";

const { StreamStatus } = live;

const openWeb = (path: string) => router.push(webScreenHref(path) as never);

/** A path of the server, on the app's own screen when there is one (a video, a channel), else on the web. */
const openPath = (path: string) => router.push((screenFor(path) ?? webScreenHref(path)) as never);

/** `/live/<id>`: a stream with its chat, whether it is scheduled, on air or over. */
export function WatchLiveScreen({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const query = useStream(streamId);
  const onward = (
    <Button variant="secondary" onPress={() => router.replace("/live")}>
      {t("notFound.action")}
    </Button>
  );
  // Laid out as it will be, so that the chat's title has its place from the first frame, and the small player of a
  // call under it.
  if (query.isPending) return <RoomToCome />;
  // The way back is where the stream has it, also when it is not there.
  if (notRead(query) || !query.data)
    return (
      <SafeAreaView className="flex-1 bg-bg">
        <View className="flex-1 justify-center">
          <FloatingBack fallback="/live" />
          <NotRead query={query} gone={onward} />
        </View>
      </SafeAreaView>
    );
  return <StreamRoom key={query.data.summary?.id} stream={query.data} />;
}

function StreamRoom({ stream }: { stream: live.Stream }) {
  const queryClient = useQueryClient();
  const summary = stream.summary;
  const streamId = summary?.id ?? "";
  const status = summary?.status ?? StreamStatus.UNSPECIFIED;
  const inFront = useAppInFront();
  const raid = useLiveRoom(stream);
  useWatchingReport(stream, inFront);
  // One player for the archive and the chat replay that follows its position.
  const replay = useArchivePlayback(
    status === StreamStatus.ENDED ? stream.archiveVideoId : "",
    summary?.title,
  );

  const player = useRef<LivePlayerHandle>(null);
  const field = useRef<ComposerHandle>(null);
  // Seen while its chat could be written in: the room of the field stays when there is nothing to put there.
  const [hadField] = useState(status !== StreamStatus.ENDED);
  // Where the stream sent its viewers as it ended, once that is known.
  const sentTo = useStream(raid?.target ? "" : stream.raidTargetStreamId).data?.summary;
  const raided = raid?.target ?? sentTo;

  if (!summary) return null;
  // Gone, or closed to them, since the stream was read.
  const archive = status !== StreamStatus.ENDED || replay.gone ? "none" : archiveState(stream);
  const foot = (hadField || archive !== "none") && <StreamWays stream={stream} archive={archive} />;
  // What comes and goes is over the chat's lines, never over its title.
  const notices = [raided && <RaidBanner key="raid" summary={raided} automatic={raid !== null} />];
  const stage =
    status === StreamStatus.LIVE && stream.playback ? (
      <LivePlayer
        handle={player}
        playback={stream.playback}
        startedAtMs={summary.startedAt ? toMillis(summary.startedAt) : Date.now()}
        lowLatency={summary.lowLatency}
        poster={thumbnailOf(summary, 640)}
        onSessionLost={() => refreshStream(queryClient, streamId)}
      />
    ) : status === StreamStatus.ENDED ? (
      <EndedStage stream={stream} replay={replay} />
    ) : (
      <UpcomingStage stream={stream} />
    );

  return (
    <RoomFrame
      testID="live-room"
      stage={stage}
      info={<StreamInfo stream={stream} player={player} field={field} />}
    >
      {status === StreamStatus.ENDED && stream.archiveVideoId ? (
        <ChatReplay stream={stream} player={replay.player} notices={notices} foot={foot} />
      ) : (
        <LiveChat stream={stream} notices={notices} field={field} foot={foot} />
      )}
    </RoomFrame>
  );
}

/** The page of a stream: its picture, the lines about it, and its chat. */
function RoomFrame({
  testID,
  stage,
  info,
  children,
}: {
  testID: string;
  stage: ReactNode;
  info: ReactNode;
  children: ReactNode;
}) {
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-black" testID={testID}>
      <SystemBars on="dark" />
      <KeyboardAvoidingView className="flex-1 bg-surface">
        <StandsOnTop>
          <View className="bg-black">
            {stage}
            <FloatingBack testID="live-back" fallback="/live" />
          </View>
          <View className="gap-2 border-b-2 border-line px-3 py-2">{info}</View>
        </StandsOnTop>
        {children}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/**
 * As high as the line under a stream's title is on air, and as wide as nothing: the line is as high before the stream
 * is read and after it is over, and nothing under it moves.
 */
const StatusStrut = () => (
  <View
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    className="w-0 overflow-hidden opacity-0"
  >
    <View className="w-24">
      <LiveMark />
    </View>
  </View>
);

/** The page while the stream is read. */
function RoomToCome() {
  const { t } = useTranslation("live");
  const chatBox = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(chatBox);
  return (
    <RoomFrame
      testID="live-room-reading"
      stage={
        <VideoStage className="items-center justify-center bg-[#17122b]">
          <ActivityIndicator color="#ffffff" />
        </VideoStage>
      }
      info={
        <>
          <View>
            <Text className="text-sm font-black"> </Text>
            <StatusStrut />
          </View>
          <ActionsToCome />
        </>
      }
    >
      <View ref={chatBox} collapsable={false} onLayout={keepsFoot} className="flex-1">
        <StandsOnTop>
          <ChatHeader title={t("chat.title")} />
        </StandsOnTop>
      </View>
    </RoomFrame>
  );
}

/** A stream that has not started: its picture, when it starts, and "tell me when it does". */
function UpcomingStage({ stream }: { stream: live.Stream }) {
  const formatMoment = useFormatMoment();
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const summary = stream.summary;
  const streamId = summary?.id ?? "";
  const scheduledMs = summary?.scheduledAt ? toMillis(summary.scheduledAt) : undefined;
  const poster = summary ? thumbnailOf(summary, 640) : undefined;
  const [reminder, setReminder] = useState(Boolean(stream.viewer?.reminderSet));
  const [busy, setBusy] = useState(false);
  const remind = async (enabled: boolean) => {
    setReminder(enabled);
    setBusy(true);
    try {
      const answer = await asAccount(() => streamClient().setReminder({ streamId, enabled }));
      if (!answer) return;
      setReminder(answer.enabled);
      say(LIVE_ANSWERS, answer.enabled ? "upcoming.reminderOn" : "upcoming.reminderOff");
      refreshStream(queryClient, streamId);
    } catch (error) {
      setReminder(!enabled);
      toast.error(errorMessage(error, { namespace: "live" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <VideoStage testID="upcoming-stage" className="items-center justify-center bg-[#17122b]">
      {poster && (
        <Image
          source={poster}
          style={{ position: "absolute", inset: 0, opacity: 0.45 }}
          contentFit="cover"
        />
      )}
      <View className="items-center gap-2 p-4">
        <Text className="rounded-full bg-white/15 px-3 py-1 text-xs font-black text-white">
          {t("upcoming.badge")}
        </Text>
        {scheduledMs !== undefined ? (
          <>
            <Countdown targetMs={scheduledMs} className="text-3xl font-black text-white" />
            <Text className="text-sm font-bold text-white/85">
              {t("upcoming.startsAt", { time: formatMoment(scheduledMs) })}
            </Text>
          </>
        ) : (
          // Drawn by hand: words on the dark stage.
          <Text className="text-xl font-black text-white">{t("upcoming.unscheduled")}</Text>
        )}
        {stream.viewer?.isOwner ? (
          <Button
            center
            variant="secondary"
            size="sm"
            onPress={() => router.push(`/studio/live/${summary?.shortId ?? ""}` as never)}
          >
            {t("app.studio")}
          </Button>
        ) : (
          <Button
            center
            testID="live-remind"
            variant={reminder ? "lime" : "secondary"}
            size="sm"
            disabled={busy}
            icon={
              reminder ? <BellRing size={16} color="#17122b" /> : <Bell size={16} color="#17122b" />
            }
            onPress={() => void remind(!reminder)}
          >
            {t(reminder ? "upcoming.reminderSet" : "upcoming.remind")}
          </Button>
        )}
      </View>
    </VideoStage>
  );
}

/**
 * Where the chat had its field, once the stream is over: a clip of it, and its archive as a video. Their room is there
 * before the archive is, so that nothing moves when it comes or fails.
 */
function StreamWays({
  stream,
  archive,
}: {
  stream: live.Stream;
  archive: ReturnType<typeof archiveState>;
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const open = archive === "ready";
  const video = stream.archiveVideoId;
  return (
    <View testID="stream-ways" className="min-h-[54px] justify-center border-t border-line px-3">
      {archive !== "none" && (
        <View
          className="flex-row flex-wrap gap-2"
          style={{ opacity: open ? 1 : 0 }}
          pointerEvents={open ? "auto" : "none"}
          accessibilityElementsHidden={!open}
          importantForAccessibility={open ? "auto" : "no-hide-descendants"}
        >
          {isOpenStreamVisibility(stream.summary?.visibility ?? 0) && (
            <Button
              testID="clip-link"
              variant="secondary"
              size="sm"
              icon={<Scissors size={16} color={colors.ink} />}
              onPress={() => router.push({ pathname: "/live/clips/new", params: { video } })}
            >
              {t("clip.make")}
            </Button>
          )}
          <Button
            testID="archive-link"
            variant="secondary"
            size="sm"
            icon={<Film size={16} color={colors.ink} />}
            onPress={() => openPath(`/watch/${video}`)}
          >
            {t("archive.open")}
          </Button>
        </View>
      )}
    </View>
  );
}

/** What an ended stream shows where the player was: its archive once that plays, or how far it is. */
function EndedStage({
  stream,
  replay,
}: {
  stream: live.Stream;
  replay: ReturnType<typeof useArchivePlayback>;
}) {
  const { t } = useTranslation("live");
  const summary = stream.summary;
  const poster = summary ? thumbnailOf(summary, 640) : undefined;
  // Gone, or closed to them, since the stream was read.
  const state = replay.gone ? "none" : archiveState(stream);
  return replay.source || replay.loading ? (
    <VideoStage testID="archive-player">
      {replay.source && (
        <VideoView player={replay.player} style={{ flex: 1 }} nativeControls contentFit="contain" />
      )}
      {replay.loading && <ActivityIndicator className="absolute inset-0" color="#ffffff" />}
    </VideoStage>
  ) : (
    <VideoStage testID="ended-stage" className="items-center justify-center bg-[#17122b]">
      {poster && (
        <Image
          source={poster}
          style={{ position: "absolute", inset: 0, opacity: 0.3 }}
          contentFit="cover"
        />
      )}
      <View className="items-center gap-2 p-4">
        {/* Drawn by hand: words on the dark stage. */}
        <Text className="text-lg font-black text-white">{t("ended.title")}</Text>
        {/* Its line stays while the archive that came is read. */}
        <Text testID={`archive-${state}`} className="text-sm font-bold text-white/85">
          {state === "ready" ? " " : t(ARCHIVE_NOTES[state])}
        </Text>
      </View>
    </VideoStage>
  );
}

/** Plays the archive on the stream's page. `gone`: there is none for this person after all. */
function useArchivePlayback(videoId: string, title: string | undefined) {
  const player = useVideoPlayer(null, (created) => {
    created.bufferOptions = RECORDED_BUFFER;
  });
  const { data: item, isLoading } = useQuery(liveQueries.archive(videoClient, videoId));
  const source = mediaUrl(item?.playback?.hlsUrl);
  // The address is another at every read; the one that plays goes on.
  const play = useEffectEvent(() => {
    if (source)
      void player
        // The title is said at the top of the full screen.
        .replaceAsync({ uri: source, contentType: "hls", metadata: { title } })
        .then(() => player.play());
  });
  const playable = Boolean(source);
  useEffect(() => {
    if (!playable) return;
    play();
    return () => player.pause();
  }, [videoId, playable, player]);
  return { player, source, loading: isLoading, gone: item === null };
}

const REPLAY_WINDOW_MS = 5 * 60_000;

/** Read-only chat replay, loaded around the archive position and capped in memory. */
function ChatReplay({
  stream,
  player,
  notices,
  foot,
}: {
  stream: live.Stream;
  player: VideoPlayer;
  /** What stands where the live chat had its field. */
  foot: ReactNode;
  /** What the page has to say over the lines; what is not there is false. */
  notices: ReactNode[];
}) {
  const { t } = useTranslation("live");
  const tiers = useGiftTiers().data?.tiers ?? [];
  const streamId = stream.summary?.id ?? "";
  const [position, setPosition] = useState(0);
  const [messages, setMessages] = useState<live.ChatMessage[]>([]);
  const chatBox = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(chatBox);
  // Windows asked for (done or on their way): the position ticks every half second, so a request
  // must outlive the tick that started it.
  const requested = useRef(new Set<number>());
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    const timer = setInterval(() => setPosition(Math.floor(player.currentTime * 1000)), 500);
    return () => clearInterval(timer);
  }, [player]);
  useEffect(() => {
    const index = Math.floor(position / REPLAY_WINDOW_MS);
    for (const window of [index, index + 1]) {
      if (requested.current.has(window)) continue;
      requested.current.add(window);
      const load = async (from: number): Promise<void> => {
        const response = await chatClient().listChatReplay({
          streamId,
          fromOffsetMs: BigInt(from),
          toOffsetMs: BigInt((window + 1) * REPLAY_WINDOW_MS),
        });
        if (!mounted.current) return;
        setMessages((current) => addChatMessages(current, response.messages, 5000));
        const last = response.messages.at(-1);
        if (
          response.truncated &&
          last &&
          Number(last.offsetMs) + 1 < (window + 1) * REPLAY_WINDOW_MS
        )
          await load(Number(last.offsetMs) + 1);
      };
      // A failed window is asked for again on the next tick.
      void load(window * REPLAY_WINDOW_MS).catch(() => requested.current.delete(window));
    }
  }, [position, streamId]);
  const shown = messages
    .filter((message) => Number(message.offsetMs) <= position)
    .slice(-300)
    .reverse();
  return (
    <View
      ref={chatBox}
      collapsable={false}
      onLayout={keepsFoot}
      testID="chat-replay"
      className="min-h-0 flex-1 bg-surface"
    >
      <StandsOnTop>
        <ChatHeader title={t("replay.title")} />
      </StandsOnTop>
      <UnderHead over={notices}>
        {(room) =>
          shown.length ? (
            <FlatList
              inverted
              // Turned over: its end is at the top.
              contentContainerStyle={{ paddingBottom: room }}
              data={shown}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ChatLine message={item} tiers={tiers} />}
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-sm font-bold text-ink-soft">{t("replay.emptyTitle")}</Text>
            </View>
          )
        }
      </UnderHead>
      {foot}
    </View>
  );
}

/** The end of a stream that sent its viewers on: where to, and a ride there unless they stay. */
function RaidBanner({
  summary,
  automatic,
}: {
  summary: live.StreamSummary;
  /** The raid just happened in front of the viewer: they are taken along unless they stay. */
  automatic: boolean;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const [left, setLeft] = useState<number | null>(automatic ? 8 : null);
  useEffect(() => {
    if (left === null) return;
    if (left <= 0) {
      router.replace(`/live/${summary.shortId}`);
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, summary.shortId]);
  return (
    // Drawn by hand: a raid's card, with the stream it goes to.
    <View testID="raid-banner" className="mx-3 mt-2 gap-2 rounded-2xl bg-brand-soft p-3">
      <View className="flex-row items-center gap-2">
        <Swords size={16} color="#5f3df0" />
        <Text className="text-sm font-black text-brand-strong">
          {t("raid.banner", { name: nameOf({ channel: summary.channel }) })}
        </Text>
      </View>
      <StreamCard summary={summary} width={220} />
      {left !== null && (
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-bold text-ink-soft">
            {t("raid.moving", { count: left })}
          </Text>
          <Button variant="ghost" size="sm" onPress={() => setLeft(null)}>
            {t("raid.stay")}
          </Button>
        </View>
      )}
    </View>
  );
}

/** The like, with the stream's count (pushed live). */
function StreamLike({ stream }: { stream: live.Stream }) {
  const subject: Subject = { type: common.SubjectType.LIVE_STREAM, id: stream.summary?.id ?? "" };
  const like = useLike(subject);
  const { data: counts } = useEngagement(subject);
  return (
    <LikeAction
      subject={subject}
      own={{
        liked: counts?.viewerReaction?.kind === engagement.ReactionKind.LIKE,
        count: Number(stream.summary?.likeCount ?? 0n),
        onChange: (liked) => void like(liked),
      }}
      testID="live-like"
    />
  );
}

/** The line under the picture: who, what, how many (a tap opens the details), and what can be done. */
function StreamInfo({
  stream,
  player,
  field,
}: {
  stream: live.Stream;
  player: RefObject<LivePlayerHandle | null>;
  field: RefObject<ComposerHandle | null>;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const [details, setDetails] = useState(false);
  const [polling, setPolling] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [ruling, setRuling] = useState(false);
  const summary = stream.summary;
  const channel = useHeldChannel(summary?.channel);
  if (!summary) return null;
  const subject: Subject = { type: common.SubjectType.LIVE_STREAM, id: summary.id };
  const onAir = summary.status === StreamStatus.LIVE;
  const ended = summary.status === StreamStatus.ENDED;
  const owner = Boolean(stream.viewer?.isOwner);
  const moderator = Boolean(stream.viewer?.isModerator);
  const icon = (Icon: LucideIcon) => <Icon size={20} color={colors.ink} />;
  const actions: SheetAction[] = [
    ...(owner
      ? [
          {
            key: "studio",
            label: t("app.studio"),
            icon: icon(SquarePlay),
            onPress: () => router.push(`/studio/live/${summary.shortId}` as never),
          },
        ]
      : []),
    ...(channel && (owner || moderator)
      ? [
          {
            key: "moderation",
            label: t("moderation.title"),
            icon: icon(ShieldCheck),
            onPress: () =>
              router.push({
                pathname: "/studio/live/moderation",
                params: { channel: channel.id },
              }),
          },
        ]
      : []),
    ...(moderator && !ended && !(stream.activePoll && !stream.activePoll.endedAt)
      ? [
          {
            key: "poll",
            label: t("poll.create"),
            icon: icon(ChartColumn),
            onPress: () => setPolling(true),
          },
        ]
      : []),
    ...(moderator && !ended
      ? [
          {
            key: "viewers",
            label: t("viewersList.open"),
            icon: icon(Users),
            onPress: () => setViewing(true),
          },
        ]
      : []),
    ...(owner && !ended
      ? [
          {
            key: "chat-settings",
            label: t("chatSettings.open"),
            icon: icon(Settings2),
            onPress: () => setRuling(true),
          },
        ]
      : []),
    // Of the last minutes; once it is over the way to a clip stands under the chat.
    ...(onAir && stream.dvrEnabled && isOpenStreamVisibility(summary.visibility)
      ? [
          {
            key: "clip",
            label: t("clip.make"),
            icon: icon(Scissors),
            onPress: () =>
              router.push({
                pathname: "/live/clips/new",
                params: {
                  stream: summary.shortId,
                  at: String(Math.floor(player.current?.offsetSeconds() ?? 0)),
                },
              }),
          },
        ]
      : []),
    {
      key: "web",
      label: t("app.openOnWeb"),
      icon: icon(ExternalLink),
      onPress: () => openWeb(`/live/${summary.shortId}`),
    },
  ];
  return (
    <>
      <View className="flex-row items-center gap-2.5">
        {channel && <UserFace testID="live-channel" channel={channel} size="sm" />}
        <Pressable
          testID="live-info"
          accessibilityRole="button"
          accessibilityLabel={t("info.open")}
          onPress={() => setDetails(true)}
          className="min-w-0 flex-1 flex-row items-center gap-2 active:opacity-70"
        >
          <View className="min-w-0 flex-1">
            <Text testID="live-title" numberOfLines={1} className="text-sm font-black text-ink">
              {summary.title}
            </Text>
            <View className="flex-row items-center">
              <StatusStrut />
              <View className="min-w-0 flex-1 flex-row items-center gap-2">
                {onAir && <LiveMark />}
                {onAir ? (
                  <ViewerCount count={summary.viewerCount} />
                ) : (
                  <Text className="text-xs font-bold text-ink-soft">
                    {t(summary.status === StreamStatus.ENDED ? "status.ended" : "status.upcoming")}
                  </Text>
                )}
                {channel && (
                  <Text numberOfLines={1} className="shrink text-xs font-bold text-ink-faint">
                    {nameOf({ channel })}
                  </Text>
                )}
              </View>
            </View>
          </View>
          <ChevronDown size={20} color={colors["ink-soft"]} />
        </Pressable>
      </View>
      <StreamDetailsSheet stream={stream} visible={details} onClose={() => setDetails(false)} />
      {polling && !ended && (
        <StreamPollSheet streamId={summary.id} onClose={() => setPolling(false)} />
      )}
      {/* Someone dismissed as a moderator while it is open no longer sees who watches. */}
      {viewing && moderator && <ViewersSheet stream={stream} onClose={() => setViewing(false)} />}
      {ruling && owner && !ended && (
        <ChatSettingsSheet stream={stream} onClose={() => setRuling(false)} />
      )}
      <ContentActions className="flex-nowrap">
        <StreamLike stream={stream} />
        {/* Until it is over what is said is the chat's; afterwards the recording is commented on like any video. The
            button is there from the start, so that none beside it moves. */}
        {(!ended || summary.startedAt) && (
          <CommentAction
            subject={subject}
            subjectAuthor={{ channel }}
            onOpen={ended ? undefined : () => field.current?.focus()}
            testID="live-comments"
          />
        )}
        <ShareAction
          subject={subject}
          title={summary.title}
          record={async () => webLink(`/live/${summary.shortId}`)}
          testID="live-share"
        />
        <SaveAction subject={subject} testID="live-save" />
        <View className="flex-1" />
        <MoreAction
          subject={subject}
          label={summary.title}
          actions={actions}
          report={!owner}
          testID="live-more"
        />
      </ContentActions>
    </>
  );
}
