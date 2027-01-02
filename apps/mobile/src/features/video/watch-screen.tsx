import { useQueryClient } from "@tanstack/react-query";
import { common, toMillis, video } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import {
  audienceKey,
  blockKind,
  formatCount,
  patchReplacedCards,
  playlistTitle,
  positionAfterReplacement,
  startPosition,
  UpNextCountdown,
  videoChoice,
  videoKeys,
  videoMeta,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import {
  ChartColumn,
  Clock3,
  ListPlus,
  type LucideIcon,
  PartyPopper,
  ThumbsDown,
} from "lucide-react-native";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, type ScrollViewInstance, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { UserFace, UserName, useHeldChannel, useNameOf } from "#/components/identity";
import { Notice } from "#/components/notice";
import { Gone, NotRead, notRead } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { usePlays } from "#/components/stands-on-top";
import { VideoStage } from "#/components/video-stage";
import { CommentsSheet } from "#/features/comments";
import { startTogether } from "#/features/create/store";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { useOwnFilm } from "#/lib/film-heard";
import { useLayout } from "#/lib/layout";
import { ARTWORK, pictureUrl } from "#/lib/picture";
import { useRenditionLimit } from "#/lib/playback";
import { say } from "#/lib/say";
import { useScreenInFront } from "#/lib/screen-in-front";
import { useTheme } from "#/lib/theme";
import { useBeingChecked } from "#/lib/withheld";
import { useCaptions, useStreams } from "./captions";
import { usePlaylistQueue, useRate, useRelated, useSaveTo, useVideo } from "./data";
import { Chapters, Description } from "./description";
import { usePlaybackReport } from "./playback";
import { useReplacedFile } from "./replaced";
import { openSaveSheet } from "./save-sheet";
import { SubscribeButton } from "./subscribe-button";
import { sourceOf, VideoCard } from "./video-card";

const { Rating, VideoStatus, TrafficSource } = video;

/** What a watch route carries: `/watch/<id>?t=90&list=<playlist>&via=<traffic source>`. */
export interface WatchParams {
  t?: string;
  list?: string;
  /** Where the viewer came from (`video.TrafficSource`), set by the app's own links. */
  via?: string;
}

/** Opens the video's editor in the studio, at one of its tabs. */
function openEditor(shortId: string, tab?: "analytics"): void {
  router.push({ pathname: "/studio/videos/[videoId]", params: { videoId: shortId, tab } });
}

/**
 * A video: the player on top (HLS, native controls, full screen and
 * picture-in-picture), then what it is and who made it, the things to do
 * with it, the chapters, the playlist it plays in, what to watch next, and
 * its comments.
 */
export function WatchScreen({ videoId, params }: { videoId: string; params: WatchParams }) {
  const { t } = useTranslation("video");
  const query = useVideo(videoId);
  // While it is read too: no toast moves as the player comes.
  usePlays();
  const onward = (
    <Button center onPress={() => router.replace("/watch")}>
      {t("watch.backToFeeds")}
    </Button>
  );
  if (notRead(query)) return <NotRead query={query} gone={onward} />;
  const item = query.data;
  if (!item?.summary) return <Gone action={onward} />;
  return <Watch key={item.summary.id} videoId={videoId} item={item} params={params} />;
}

function Watch({
  videoId,
  item,
  params,
}: {
  videoId: string;
  item: video.Video;
  params: WatchParams;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("video");
  const queryClient = useQueryClient();
  const { width } = useLayout();
  const summary = item.summary as video.VideoSummary;
  const channel = summary.channel;
  const isOwner = item.viewer?.isOwner ?? false;
  const scroller = useRef<ScrollViewInstance>(null);
  const [time, setTime] = useState(0);
  const [ended, setEnded] = useState(false);
  const [comments, setComments] = useState(false);
  const [source] = useState(() => (params.list ? TrafficSource.PLAYLIST : sourceOf(params.via)));

  // The owner may replace the file while it plays: the new one goes on from where this one was.
  const resumeAt = useRef<number | null>(null);
  useReplacedFile(summary.id, videoId, () => {
    resumeAt.current = player.currentTime;
  });
  const replacedAt = item.replacedAt ? toMillis(item.replacedAt) : 0;
  useEffect(() => {
    if (replacedAt) patchReplacedCards(queryClient, summary);
  }, [replacedAt, summary, queryClient]);

  // The owner's own upload, while it may not be shown to others.
  const checking = useBeingChecked(item.studio?.assetId, Boolean(item.studio));
  const playable = Boolean(item.playback) && !checking;
  const streams = useStreams(item);
  const uri = playable ? streams : undefined;
  const picture = item.playback?.poster ?? summary.thumbnail;
  const poster = pictureUrl(picture, width);
  const artwork = pictureUrl(picture, ARTWORK);
  const player = useVideoPlayer(
    uri
      ? {
          uri,
          ...(item.playback?.hlsUrl ? { contentType: "hls" as const } : {}),
          metadata: { title: summary.title, artist: nameOf({ channel }), artwork },
        }
      : null,
    (created) => {
      created.timeUpdateEventInterval = 1;
      // Picture-in-picture (and the lock screen's controls) keep playing outside the app.
      created.staysActiveInBackground = true;
      created.showNowPlayingNotification = true;
      created.currentTime =
        resumeAt.current === null
          ? startPosition(params.t, summary)
          : positionAfterReplacement(resumeAt.current, summary.durationSeconds);
      created.play();
    },
  );
  useRenditionLimit(player, item.playback);
  useOwnFilm(player, playable);
  const report = usePlaybackReport({
    videoId: playable ? summary.id : undefined,
    player,
    source,
    onViewCount: (viewCount) =>
      queryClient.setQueryData<video.Video | null>(videoKeys.video(videoId), (current) =>
        current?.summary && current.summary.viewCount !== viewCount
          ? { ...current, summary: { ...current.summary, viewCount } }
          : current,
      ),
  });
  useEventListener(player, "timeUpdate", ({ currentTime }) => setTime(Math.floor(currentTime)));
  useCaptions(player, item.subtitles);
  // A player without a video says that it came to its end, too.
  useEventListener(player, "playToEnd", () => playable && setEnded(true));
  useEventListener(player, "playingChange", ({ isPlaying }) => {
    if (isPlaying) setEnded(false);
  });

  const related = useRelated(summary.id, true);
  const queue = usePlaylistQueue(params.list, summary.id);
  const next = queue.next ?? related.data?.[0];
  const playNext = () => {
    if (!next) return;
    router.replace({
      pathname: "/watch/[videoId]",
      params: {
        videoId: next.shortId || next.id,
        ...(queue.next && params.list
          ? { list: params.list }
          : { via: String(TrafficSource.RELATED) }),
      },
    });
  };
  const seek = (seconds: number) => {
    player.currentTime = seconds;
    player.play();
    scroller.current?.scrollTo({ y: 0, animated: true });
  };

  const audience = audienceKey(summary.visibility, item.allowLink);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="watch-screen">
      <VideoStage>
        {playable ? (
          <VideoView
            testID="video-player"
            player={player}
            style={{ flex: 1 }}
            contentFit="contain"
            nativeControls
            fullscreenOptions={{ enable: true }}
            allowsPictureInPicture
            startsPictureInPictureAutomatically
            {...report}
          />
        ) : (
          <Blocked item={item} poster={poster} checking={checking} />
        )}
        {ended && next ? <UpNext next={next} onGo={playNext} onReplay={() => seek(0)} /> : null}
      </VideoStage>
      <ScrollView ref={scroller} contentContainerClassName="gap-4 px-4 pt-4 pb-12">
        {isOwner ? <OwnerNotice summary={summary} /> : null}
        <View className="gap-1">
          <Text testID="video-title" className="text-xl leading-snug font-black text-ink">
            {summary.title}
          </Text>
          {audience || summary.adultsOnly ? (
            <Text className="text-sm font-bold text-ink-soft">
              {summary.adultsOnly ? "🔞 18+  " : ""}
              {audience ? t(audience) : ""}
            </Text>
          ) : null}
          <Text className="text-xs font-bold text-ink-soft">{videoMeta(i18n, summary)}</Text>
        </View>

        {channel ? (
          <View className="flex-row items-center gap-3">
            <View className="flex-1 flex-row items-center gap-3">
              <UserFace channel={channel} size="md" outlined />
              <View className="flex-1">
                <UserName testID="watch-channel" channel={channel} />
                <Text numberOfLines={1} className="text-xs text-ink-soft">
                  <SubscriberCount channel={channel} />
                </Text>
              </View>
            </View>
            {isOwner ? (
              <Button size="sm" variant="secondary" onPress={() => openEditor(summary.shortId)}>
                {t("watch.edit")}
              </Button>
            ) : (
              <SubscribeButton
                channel={channel}
                subscribed={item.viewer?.subscribed ?? false}
                notificationLevel={item.viewer?.notificationLevel}
                sourceVideoId={summary.id}
              />
            )}
          </View>
        ) : null}

        <Actions
          item={item}
          videoId={videoId}
          onComments={() => setComments(true)}
          onParty={() =>
            startTogether({
              kind: "party",
              party: {
                video: videoChoice(summary),
                playlistId: params.list,
                position: () => {
                  try {
                    return Math.min(player.currentTime, Math.max(0, summary.durationSeconds - 1));
                  } catch {
                    return 0;
                  }
                },
              },
            })
          }
        />

        <Description item={item} onSeek={seek} />
        <Chapters chapters={item.chapters} time={time} onSeek={seek} />

        {params.list ? (
          <Queue
            title={queue.playlist}
            videos={queue.videos}
            currentId={summary.id}
            list={params.list}
          />
        ) : null}

        <View className="-mx-4 gap-1">
          <View className="px-4">
            <Heading level={3}>{t("watch.related")}</Heading>
          </View>
          {notRead(related) ? (
            <NotRead query={related} />
          ) : related.data && related.data.length > 0 ? (
            related.data.map((entry) => (
              <VideoCard key={entry.id} summary={entry} source={TrafficSource.RELATED} />
            ))
          ) : (
            <Text className="px-4 py-4 text-center text-sm text-ink-soft">
              {t("watch.noRelated")}
            </Text>
          )}
        </View>
      </ScrollView>
      <CommentsSheet
        subject={{ type: common.SubjectType.VIDEO, id: summary.id }}
        visible={comments}
        onClose={() => setComments(false)}
        subjectAuthor={{ channel: summary.channel }}
        // A time in a comment (`3:15`) jumps the player there, with the comments out of its way.
        playing={{
          currentTime: () => player.currentTime,
          seekTo: (seconds) => {
            setComments(false);
            seek(seconds);
          },
        }}
        defaultChannelId={isOwner ? summary.channel?.id : undefined}
      />
    </SafeAreaView>
  );
}

function SubscriberCount({ channel: given }: { channel: common.ChannelSummary }) {
  const { t, i18n } = useTranslation("video");
  const channel = useHeldChannel(given);
  return (
    <>
      {t("channel.subscribers", {
        count: Number(channel.subscriberCount),
        formatted: formatCount(i18n.language, channel.subscriberCount),
      })}
    </>
  );
}

/** What stands in for the player when the video may not be played: age, sign-in, or not ready yet. */
function Blocked({
  item,
  poster,
  checking,
}: {
  item: video.Video;
  poster: string | undefined;
  /** The viewer's own upload, being looked at before others may see it. */
  checking: boolean;
}) {
  const { t } = useTranslation(["video", "media"]);
  const kind = blockKind(item);
  return (
    <View testID="video-blocked" className="flex-1 items-center justify-center p-6">
      {poster ? (
        <Image
          source={poster}
          style={{ position: "absolute", inset: 0, opacity: 0.35 }}
          contentFit="cover"
          blurRadius={20}
        />
      ) : null}
      <Text className="text-3xl">{checking || kind === "processing" ? "⏳" : "😢"}</Text>
      <Text className="mt-2 text-center text-base font-black text-white">
        {checking ? t("media:check.title") : t(`watch.blocked.${kind}Title`)}
      </Text>
      <Text className="mt-1 text-center text-sm text-white/80">
        {checking ? t("media:check.hidden") : t(`watch.blocked.${kind}Body`)}
      </Text>
    </View>
  );
}

/** What only the owner is told above the title: a draft, scheduled, or private video. */
function OwnerNotice({ summary }: { summary: video.VideoSummary }) {
  const { t, i18n } = useTranslation("video");
  const text =
    summary.status === VideoStatus.DRAFT
      ? t("watch.owner.draft")
      : summary.status === VideoStatus.SCHEDULED && summary.scheduledAt
        ? t("watch.owner.scheduled", {
            date: formatDate(i18n.language, toMillis(summary.scheduledAt), "dayLongTime"),
          })
        : summary.visibility === common.Visibility.PRIVATE
          ? t("watch.owner.private")
          : "";
  if (!text) return null;
  return (
    <Notice
      tone="warn"
      icon={null}
      testID="owner-notice"
      action={
        <Pressable
          testID="owner-notice-open"
          accessibilityRole="link"
          hitSlop={12}
          onPress={() => openEditor(summary.shortId)}
        >
          <Text className="text-sm font-black text-[#17122b] underline">
            {t("watch.owner.openStudio")}
          </Text>
        </Pressable>
      }
    >
      {text}
    </Notice>
  );
}

/** Like / dislike, watch later, save, share — and for the owner, the studio on the web. */
function Actions({
  item,
  videoId,
  onComments,
  onParty,
}: {
  item: video.Video;
  videoId: string;
  onComments(): void;
  onParty(): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const rate = useRate(videoId);
  const saveTo = useSaveTo();
  const summary = item.summary as video.VideoSummary;
  const subject = { type: common.SubjectType.VIDEO, id: summary.id };
  const rating = item.viewer?.rating ?? Rating.NONE;
  const liked = rating === Rating.LIKE;
  const disliked = rating === Rating.DISLIKE;
  const icon = (Icon: LucideIcon, fill = "none") => (
    <Icon size={20} color={colors.ink} fill={fill} />
  );
  const published = summary.status === VideoStatus.PUBLISHED;
  const inWatchLater = item.viewer?.inWatchLater ?? false;

  const toggleWatchLater = async () => {
    const key = videoKeys.video(videoId);
    const flip = (value: boolean) =>
      queryClient.setQueryData<video.Video | null>(key, (current) =>
        current?.viewer
          ? { ...current, viewer: { ...current.viewer, inWatchLater: value } }
          : current,
      );
    flip(!inWatchLater);
    const said = () =>
      say(VIDEO_ANSWERS, inWatchLater ? "save.removedWatchLater" : "save.addedWatchLater");
    if (!(await saveTo("WL", summary, !inWatchLater, said))) flip(inWatchLater);
  };

  // A video's like is its rating; the dislike sits in the more menu.
  return (
    <ContentActions className="-mx-2">
      <LikeAction
        subject={subject}
        own={{
          liked,
          count: Number(summary.likeCount),
          disabled: !published,
          onChange: (like) => void rate(item, like ? Rating.LIKE : Rating.NONE),
        }}
        testID="video-like"
      />
      <CommentAction
        subject={subject}
        count={Number(summary.commentCount)}
        onOpen={onComments}
        testID="watch-comments"
      />
      <ShareAction
        subject={subject}
        title={summary.title}
        disabled={!published}
        testID="video-share"
      />
      <SaveAction
        subject={subject}
        entries={[
          {
            key: "watch-later",
            label: inWatchLater ? t("save.inWatchLater") : t("save.watchLater"),
            icon: icon(Clock3),
            onPress: () => void toggleWatchLater(),
          },
          {
            key: "playlist",
            label: t("save.toPlaylist"),
            icon: icon(ListPlus),
            onPress: () => openSaveSheet(summary),
          },
        ]}
        testID="video-save"
      />
      <MoreAction
        subject={subject}
        label={summary.title}
        report={!item.viewer?.isOwner}
        actions={[
          ...(published
            ? [
                {
                  key: "dislike",
                  label: disliked ? t("watch.undislike") : t("watch.dislike"),
                  icon: icon(ThumbsDown, disliked ? colors.ink : undefined),
                  onPress: () => void rate(item, disliked ? Rating.NONE : Rating.DISLIKE),
                },
              ]
            : []),
          ...(item.playback && published
            ? [{ key: "party", label: t("party.start"), icon: icon(PartyPopper), onPress: onParty }]
            : []),
          ...(item.viewer?.isOwner
            ? [
                {
                  key: "analytics",
                  label: t("watch.analytics"),
                  icon: icon(ChartColumn),
                  onPress: () => openEditor(summary.shortId, "analytics"),
                },
              ]
            : []),
        ]}
        testID="video-more"
      />
    </ContentActions>
  );
}

/** The playlist being played, the current video marked; a tap jumps anywhere in it. */
function Queue({
  title,
  videos,
  currentId,
  list,
}: {
  title: video.Playlist | undefined;
  videos: video.VideoSummary[];
  currentId: string;
  list: string;
}) {
  const { t } = useTranslation("video");
  const index = videos.findIndex((entry) => entry.id === currentId);
  return (
    <View testID="watch-queue" className="gap-2 rounded-card bg-surface-2 py-3">
      <Text className="px-4 font-black text-ink">
        {title ? playlistTitle(title, t) : t("playlist.queue")}
        {index >= 0 ? `  ${index + 1} / ${videos.length}` : ""}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2 px-4">
          {videos.map((entry) => (
            <Pressable
              key={entry.id}
              accessibilityRole="button"
              accessibilityLabel={entry.title}
              onPress={() =>
                router.replace({
                  pathname: "/watch/[videoId]",
                  params: { videoId: entry.shortId || entry.id, list },
                })
              }
              className={`w-36 gap-1 rounded-xl p-1 ${entry.id === currentId ? "bg-brand-soft" : ""}`}
            >
              <View className="aspect-video overflow-hidden rounded-lg bg-surface-3">
                <QueueThumb summary={entry} />
              </View>
              <Text numberOfLines={2} className="text-xs font-bold text-ink">
                {entry.title}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function QueueThumb({ summary }: { summary: video.VideoSummary }) {
  const uri = pictureUrl(summary.thumbnail, 144);
  return uri ? <Image source={uri} style={{ flex: 1 }} contentFit="cover" /> : null;
}

const unwatched = () => () => {};

/**
 * Over the picture once a video has ended: the next one, starting by itself unless cancelled, and
 * not while the person is busy with something else (`UpNextCountdown`) or on another screen: it
 * counts from the start again when they are back.
 */
function UpNext({
  next,
  onGo,
  onReplay,
}: {
  next: video.VideoSummary;
  onGo(): void;
  onReplay(): void;
}) {
  const { t } = useTranslation("video");
  const go = useRef(onGo);
  useEffect(() => {
    go.current = onGo;
  });
  const [countdown] = useState(() => new UpNextCountdown(() => go.current()));
  const inFront = useScreenInFront();
  // Nobody watching it, it does not run. It waits alone: a video on the screen in front has its own.
  const state = useSyncExternalStore(inFront ? countdown.subscribe : unwatched, countdown.current);
  return (
    <View
      testID="up-next"
      className="absolute inset-0 items-center justify-center gap-2 bg-black/80 px-4"
    >
      <Text className="text-xs font-bold text-white/80">
        {state.kind === "counting"
          ? t("watch.upNextIn", { seconds: state.seconds })
          : t("watch.upNext")}
      </Text>
      <Text numberOfLines={2} className="text-center text-base font-black text-white">
        {next.title}
      </Text>
      <View className="flex-row gap-1.5">
        {/* Its place stays once it has been used: the other two are not under the finger then. */}
        <UpNextButton
          label={t("actions.cancel")}
          onPress={countdown.cancel}
          hidden={state.kind === "off"}
        />
        <UpNextButton label={t("player.replay")} onPress={onReplay} />
        <UpNextButton testID="up-next-play" label={t("watch.playNext")} onPress={onGo} strong />
      </View>
    </View>
  );
}

function UpNextButton({
  label,
  onPress,
  strong,
  hidden,
  testID,
}: {
  label: string;
  onPress(): void;
  strong?: boolean;
  hidden?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      disabled={hidden}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      // As close as the web's: the three stand on one line on a narrow phone.
      hitSlop={{ top: 4, bottom: 4 }}
      className={`h-9 justify-center rounded-full px-3 ${strong ? "bg-white" : "bg-white/20"} ${hidden ? "opacity-0" : ""}`}
    >
      <Text
        numberOfLines={1}
        className={`text-sm font-black ${strong ? "text-[#17122b]" : "text-white"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
